import { GoogleGenAI, Type } from "@google/genai";
import { Candidate, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeResumes(
  jobDescription: string,
  candidates: Candidate[]
): Promise<AnalysisResult> {
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    You are an expert HR Recruitment AI. 
    Analyze the following resumes against the provided Job Description.
    
    Job Description:
    ${jobDescription}
    
    Candidates:
    ${candidates.map(c => `ID: ${c.id}, Name: ${c.name}, Resume Content: ${c.resumeText}`).join("\n\n---\n\n")}
    
    Tasks:
    1. Rank all candidates based on their fit for the job description (0-100 score).
    2. Identify the single best candidate (topCandidateId).
    3. For EVERY candidate, provide a detailed "matchReason" (why they fit or don't) and "improvementFeedback" (specific areas they should improve or skills they should acquire to be a better fit for this or similar roles).
    4. Provide an overall summary of the candidate pool.
    
    Return the result in JSON format.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topCandidateId: { type: Type.STRING },
          rankings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                candidateId: { type: Type.STRING },
                score: { type: Type.NUMBER },
                matchReason: { type: Type.STRING },
                improvementFeedback: { type: Type.STRING },
              },
              required: ["candidateId", "score", "matchReason", "improvementFeedback"],
            },
          },
          overallSummary: { type: Type.STRING },
        },
        required: ["topCandidateId", "rankings", "overallSummary"],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  // Extract JSON if it's wrapped in markdown blocks
  const markdownMatch = text.match(/```json\s?([\s\S]*?)\s?```/);
  const jsonString = markdownMatch ? markdownMatch[1] : (text.match(/{[\s\S]*}/)?.[0] || text);
  
  try {
    return JSON.parse(jsonString.trim()) as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("The AI returned an invalid response format. Please try again.");
  }
}

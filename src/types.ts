export interface Candidate {
  id: string;
  name: string;
  email?: string;
  resumeText: string;
  fileName: string;
}

export interface AnalysisResult {
  topCandidateId: string;
  rankings: {
    candidateId: string;
    score: number; // 0-100
    matchReason: string;
    improvementFeedback: string;
  }[];
  overallSummary: string;
}

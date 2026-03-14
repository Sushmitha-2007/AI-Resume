import React, { useCallback } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { Candidate } from '../types';
import * as pdfjs from 'pdfjs-dist';

// Initialize PDF.js worker using the recommended Vite way
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).href;

interface ResumeUploadProps {
  onFilesAdded: (candidates: Candidate[]) => void;
  candidates: Candidate[];
  onRemove: (id: string) => void;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({ onFilesAdded, candidates, onRemove }) => {
  const extractTextFromPdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const newCandidates: Candidate[] = [];
    const files = Array.from(e.target.files) as File[];
    for (const file of files) {
      let text = '';
      if (file.type === 'application/pdf') {
        try {
          text = await extractTextFromPdf(file);
        } catch (err) {
          console.error("Error parsing PDF:", err);
          text = "Error parsing PDF content.";
        }
      } else {
        text = await file.text();
      }

      newCandidates.push({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name.replace(/\.[^/.]+$/, ""),
        resumeText: text,
        fileName: file.name
      });
    }
    onFilesAdded(newCandidates);
  };

  return (
    <div className="space-y-4">
      <div className="relative group">
        <input
          type="file"
          multiple
          accept=".pdf,.txt"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div className="border-2 border-dashed border-zinc-300 group-hover:border-zinc-500 transition-colors rounded-xl p-8 flex flex-col items-center justify-center bg-zinc-50/50">
          <Upload className="w-8 h-8 text-zinc-400 mb-2" />
          <p className="text-sm font-medium text-zinc-600">Click or drag resumes here</p>
          <p className="text-xs text-zinc-400 mt-1">Supports PDF and Text files</p>
        </div>
      </div>

      {candidates.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {candidates.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-3 bg-white border border-zinc-200 rounded-lg shadow-sm">
              <div className="flex items-center space-x-3 overflow-hidden">
                <FileText className="w-5 h-5 text-zinc-400 shrink-0" />
                <span className="text-sm font-medium text-zinc-700 truncate">{c.fileName}</span>
              </div>
              <button 
                onClick={() => onRemove(c.id)}
                className="p-1 hover:bg-zinc-100 rounded-full text-zinc-400 hover:text-zinc-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import { useState } from 'react';
import { Briefcase, Users, Sparkles, AlertCircle, CheckCircle2, ArrowRight, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Candidate, AnalysisResult } from './types';
import { ResumeUpload } from './components/ResumeUpload';
import { analyzeResumes } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [jobDescription, setJobDescription] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      setError('Please provide a job description.');
      return;
    }
    if (candidates.length === 0) {
      setError('Please upload at least one resume.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeResumes(jobDescription, candidates);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze resumes. Please check your API key and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const topCandidate = result ? candidates.find(c => c.id === result.topCandidateId) : null;
  const topRanking = result ? result.rankings.find(r => r.candidateId === result.topCandidateId) : null;

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans selection:bg-zinc-200">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">TalentAI</h1>
          </div>
          <div className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
            Resume Intelligence v1.0
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Input Section */}
          <div className="lg:col-span-5 space-y-8">
            <section className="space-y-4">
              <div className="flex items-center space-x-2 text-zinc-500">
                <Briefcase className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Job Requirements</h2>
              </div>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="w-full h-64 p-4 bg-white border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all resize-none text-sm leading-relaxed shadow-sm"
              />
            </section>

            <section className="space-y-4">
              <div className="flex items-center space-x-2 text-zinc-500">
                <Users className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Candidates</h2>
              </div>
              <ResumeUpload 
                candidates={candidates}
                onFilesAdded={(newOnes) => setCandidates([...candidates, ...newOnes])}
                onRemove={(id) => setCandidates(candidates.filter(c => c.id !== id))}
              />
            </section>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || candidates.length === 0}
              className={cn(
                "w-full py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center space-x-2",
                isAnalyzing 
                  ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" 
                  : "bg-zinc-900 text-white hover:bg-zinc-800 active:scale-[0.98] shadow-lg shadow-zinc-200"
              )}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Resumes...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run AI Selection</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </div>

          {/* Results Section */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!result && !isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4 border-2 border-dashed border-zinc-200 rounded-3xl p-12 bg-white/50"
                >
                  <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
                    <Info className="w-8 h-8 text-zinc-300" />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-400">Ready for Analysis</h3>
                  <p className="text-zinc-400 max-w-xs text-sm">
                    Upload resumes and provide a job description to see AI-powered rankings and feedback.
                  </p>
                </motion.div>
              )}

              {isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center space-y-6"
                >
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-zinc-100 border-t-zinc-900 rounded-full animate-spin" />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-zinc-900" />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="text-lg font-bold">Processing Intelligence</h3>
                    <p className="text-sm text-zinc-500 animate-pulse">Gemini is evaluating candidates against your criteria...</p>
                  </div>
                </motion.div>
              )}

              {result && !isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  {/* Top Candidate Card */}
                  <section className="bg-zinc-900 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Sparkles className="w-32 h-32" />
                    </div>
                    <div className="relative z-10 space-y-6">
                      <div className="inline-flex items-center px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        Best Match Selected
                      </div>
                      <div>
                        <h2 className="text-4xl font-bold tracking-tight mb-2">{topCandidate?.name}</h2>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-medium text-zinc-300">Match Score: {topRanking?.score}%</span>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                        <p className="text-sm leading-relaxed text-zinc-300 italic">
                          "{topRanking?.matchReason}"
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Summary */}
                  <section className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Pool Summary</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{result.overallSummary}</p>
                  </section>

                  {/* Other Candidates & Feedback */}
                  <section className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Candidate Feedback</h3>
                    <div className="space-y-4">
                      {result.rankings
                        .filter(r => r.candidateId !== result.topCandidateId)
                        .sort((a, b) => b.score - a.score)
                        .map((ranking) => {
                          const candidate = candidates.find(c => c.id === ranking.candidateId);
                          return (
                            <div key={ranking.candidateId} className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow group">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h4 className="font-bold text-lg">{candidate?.name}</h4>
                                  <span className="text-xs font-medium text-zinc-400 uppercase tracking-tighter">Score: {ranking.score}%</span>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center group-hover:bg-zinc-100 transition-colors">
                                  <ArrowRight className="w-5 h-5 text-zinc-300 group-hover:text-zinc-900 transition-colors" />
                                </div>
                              </div>
                              <div className="space-y-4">
                                <div>
                                  <p className="text-xs font-bold text-zinc-400 uppercase mb-1">Analysis</p>
                                  <p className="text-sm text-zinc-600 leading-relaxed">{ranking.matchReason}</p>
                                </div>
                                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                                  <p className="text-xs font-bold text-zinc-400 uppercase mb-2 flex items-center">
                                    <Sparkles className="w-3 h-3 mr-1 text-zinc-900" />
                                    Growth Areas
                                  </p>
                                  <p className="text-sm text-zinc-700 leading-relaxed italic">
                                    {ranking.improvementFeedback}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

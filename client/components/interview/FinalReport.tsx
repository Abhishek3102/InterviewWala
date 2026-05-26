import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, AlertTriangle, ShieldCheck, User, Brain, MessageSquare, Mic } from 'lucide-react';

interface FinalReportProps {
  sessionId: string;
}

export function FinalReport({ sessionId }: FinalReportProps) {
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch(`http://localhost:8000/interview/report/${sessionId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('cipher_token')}`
          }
        });
        
        if (!response.ok) throw new Error('Failed to fetch report');
        const data = await response.json();
        setReportData(data);
      } catch (err) {
        console.error("Error fetching report:", err);
        setError("Failed to generate AI evaluation report.");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [sessionId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-2xl font-bold text-white">Compiling AI Evaluation Matrix</h2>
        <p className="text-gray-400 mt-2">Aggregating technical scores, voice analysis, and proctoring logs...</p>
      </div>
    );
  }

  if (error || !reportData || !reportData.summary) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-white">Generation Failed</h2>
        <p className="text-gray-400 mt-2">{error}</p>
      </div>
    );
  }

  const { summary, history } = reportData;

  return (
    <div className="w-full max-w-5xl mx-auto p-6 lg:p-12 space-y-12">
      {/* Header section */}
      <div className="text-center mb-12 print:mb-8">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-white print:text-black mb-4 font-sora"
        >
          Final AI Assessment
        </motion.h1>
        <p className="text-gray-400 print:text-gray-600">Comprehensive Hiring Recommendation Report</p>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:grid-cols-3">
        {/* Technical Score */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0a101d] print:bg-gray-100 print:border-gray-300 border border-white/5 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Brain className="text-blue-400" />
            <h3 className="text-xl font-semibold text-white print:text-black">Technical</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(summary.technical_skills || {}).map(([skill, level]: any) => (
              <div key={skill} className="flex justify-between items-center">
                <span className="text-gray-400 print:text-gray-700">{skill}</span>
                <span className="text-white print:text-black font-medium">{level}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Behavioral */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-[#0a101d] print:bg-gray-100 print:border-gray-300 border border-white/5 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <User className="text-purple-400" />
            <h3 className="text-xl font-semibold text-white print:text-black">Behavioral</h3>
          </div>
          <p className="text-gray-300 print:text-gray-800 leading-relaxed text-sm">{summary.behavioral}</p>
          <div className="mt-4 pt-4 border-t border-white/5 print:border-gray-300">
            <span className="text-gray-500 print:text-gray-600 text-xs">Communication</span>
            <p className="text-gray-300 print:text-gray-800 leading-relaxed text-sm mt-1">{summary.communication}</p>
          </div>
        </motion.div>

        {/* Integrity */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-[#0a101d] print:bg-gray-100 print:border-gray-300 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="text-emerald-400" />
              <h3 className="text-xl font-semibold text-white print:text-black">Integrity & Voice</h3>
            </div>
            <p className="text-gray-300 print:text-gray-800 leading-relaxed text-sm mb-4">{summary.integrity_monitoring}</p>
          </div>
          
          <div className="bg-white/5 print:bg-white rounded-xl p-4 flex items-center justify-between">
            <span className="text-gray-400 print:text-gray-600">Confidence Score</span>
            <span className="text-2xl font-bold text-emerald-400">{summary.overall_confidence}</span>
          </div>
        </motion.div>
      </div>

      {/* Final Recommendation */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.4 }} 
        className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 print:bg-none print:bg-gray-100 border border-white/10 print:border-gray-300 rounded-3xl p-8 md:p-12 text-center"
      >
        <h2 className="text-sm font-semibold tracking-widest text-gray-400 print:text-gray-600 uppercase mb-4">AI Hiring Decision</h2>
        <p className="text-2xl md:text-4xl font-bold text-white print:text-black font-sora mb-6">
          {summary.hiring_recommendation}
        </p>
        <button 
          onClick={handlePrint}
          className="bg-white text-black font-semibold rounded-full px-8 py-3 hover:bg-gray-200 transition-colors print:hidden"
        >
          Download Full Report
        </button>
      </motion.div>

      {/* Detailed Interview History */}
      {history && history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-16 space-y-8 print:break-before-page print:mt-8"
        >
          <div className="border-b border-white/10 print:border-gray-300 pb-4 mb-8">
            <h2 className="text-3xl font-bold text-white print:text-black font-sora">Detailed Interview Breakdown</h2>
            <p className="text-gray-400 print:text-gray-600 mt-2">Question-by-question analysis of technical accuracy and voice metrics.</p>
          </div>

          <div className="space-y-8">
            {history.map((item: any, index: number) => (
              <div key={index} className="bg-[#0a101d]/50 print:bg-white border border-white/5 print:border-gray-300 rounded-2xl p-6 md:p-8">
                
                {/* Question */}
                <div className="mb-6">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="bg-blue-500/20 text-blue-400 rounded-lg p-2 mt-1">
                      <MessageSquare size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-blue-400 mb-1">Question {index + 1}</h4>
                      <p className="text-lg text-white print:text-black leading-relaxed">{item.question}</p>
                    </div>
                  </div>
                </div>

                {/* Answer */}
                <div className="mb-6 pl-12">
                  <h4 className="text-sm font-medium text-purple-400 mb-2">Candidate's Answer</h4>
                  <div className="bg-white/5 print:bg-gray-50 print:border print:border-gray-200 rounded-xl p-4">
                    <p className="text-gray-300 print:text-gray-800 leading-relaxed italic">
                      "{item.answer || "No vocal response detected."}"
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-12 mt-6 border-t border-white/5 print:border-gray-200 pt-6">
                  {/* AI Evaluation */}
                  <div>
                    <h4 className="text-sm font-medium text-emerald-400 mb-4 flex items-center gap-2">
                      <Brain size={16} /> Technical Evaluation
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center bg-black/20 print:bg-gray-100 print:border print:border-gray-200 p-3 rounded-lg">
                        <span className="text-gray-400 print:text-gray-600 text-sm">Score</span>
                        <span className="text-white print:text-black font-bold">{item.evaluation?.technical_score}/10</span>
                      </div>
                      <div className="flex justify-between items-center bg-black/20 print:bg-gray-100 print:border print:border-gray-200 p-3 rounded-lg">
                        <span className="text-gray-400 print:text-gray-600 text-sm">Clarity</span>
                        <span className="text-white print:text-black font-bold">{item.evaluation?.communication_score}/10</span>
                      </div>
                      <p className="text-sm text-gray-400 print:text-gray-700 mt-3 leading-relaxed">
                        {item.evaluation?.feedback}
                      </p>
                    </div>
                  </div>

                  {/* Voice Metrics */}
                  <div>
                    <h4 className="text-sm font-medium text-pink-400 mb-4 flex items-center gap-2">
                      <Mic size={16} /> Voice Analytics
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center bg-black/20 print:bg-gray-100 print:border print:border-gray-200 p-3 rounded-lg">
                        <span className="text-gray-400 print:text-gray-600 text-sm">Confidence</span>
                        <span className="text-white print:text-black font-bold">
                          {item.voice_metrics?.confidenceScore ? `${item.voice_metrics.confidenceScore}%` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center bg-black/20 print:bg-gray-100 print:border print:border-gray-200 p-3 rounded-lg">
                        <span className="text-gray-400 print:text-gray-600 text-sm">Speech Speed</span>
                        <span className="text-white print:text-black font-bold">{item.voice_metrics?.speechSpeed || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between items-center bg-black/20 print:bg-gray-100 print:border print:border-gray-200 p-3 rounded-lg">
                        <span className="text-gray-400 print:text-gray-600 text-sm">Hesitation Level</span>
                        <span className="text-white print:text-black font-bold">{item.voice_metrics?.hesitationLevel || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </motion.div>
      )}

    </div>
  );
}

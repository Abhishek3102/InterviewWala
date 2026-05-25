import React from "react";
import { motion } from "framer-motion";
import { FileText, ShieldAlert, CheckCircle, AlertOctagon } from "lucide-react";

export function InterviewReportPreview() {
  return (
    <section className="py-24 relative overflow-hidden bg-[#050816]">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        
        {/* Left: Visual Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="order-2 lg:order-1 relative"
        >
          {/* Main Report Card */}
          <div className="bg-[#0a0f24] border border-blue-500/20 rounded-2xl p-8 shadow-2xl relative z-10">
            <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-6">
              <div>
                <h3 className="text-xl font-semibold text-white">Integrity Assessment</h3>
                <p className="text-sm text-slate-400">Session ID: #CX-8992-ALPHA</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-sora font-bold text-emerald-400">91%</div>
                <div className="text-xs uppercase tracking-wider text-slate-500 font-medium">Trust Score</div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Flags */}
              <div>
                <h4 className="text-sm uppercase tracking-wider text-slate-500 font-semibold mb-3">Behavioral Flags</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <AlertOctagon className="w-5 h-5 text-yellow-400" />
                    <div>
                      <div className="text-sm font-medium text-yellow-100">2 Suspicious Glances</div>
                      <div className="text-xs text-yellow-400/70">Candidate looked off-screen (00:14, 02:45)</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="text-sm font-medium text-emerald-100">Clean Environment</div>
                      <div className="text-xs text-emerald-400/70">No prohibited objects detected in frame.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Verdict */}
              <div className="pt-4 border-t border-white/10">
                <h4 className="text-sm uppercase tracking-wider text-slate-500 font-semibold mb-2">AI Verdict</h4>
                <div className="p-4 bg-blue-950/30 border border-blue-500/20 rounded-xl">
                  <p className="text-sm text-blue-100 leading-relaxed">
                    <strong className="text-white">Analysis:</strong> Candidate maintained acceptable interview integrity. Minor gaze deviations align with natural thought processing. Audio responses indicate strong domain knowledge without external assistance.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] pointer-events-none -z-10" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/20 rounded-full blur-[80px] pointer-events-none -z-10" />
        </motion.div>

        {/* Right: Copy */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="order-1 lg:order-2 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <FileText className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide uppercase">Automated Reporting</span>
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-bold font-sora">
            Decision Intelligence, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">Delivered Instantly.</span>
          </h2>
          
          <p className="text-slate-400 text-lg leading-relaxed">
            Eliminate manual video review. After every session, CipherEye compiles a comprehensive <strong>Integrity Report</strong> detailing behavioral anomalies, environmental threats, and a synthesized AI verdict.
          </p>

          <ul className="space-y-4 pt-4">
            <li className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-blue-400 mt-1" />
              <div>
                <h4 className="font-semibold text-white">Trust Scoring</h4>
                <p className="text-sm text-slate-400">Quantifiable integrity metrics based on gaze stability and anomaly frequency.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-400 mt-1" />
              <div>
                <h4 className="font-semibold text-white">Actionable Verdicts</h4>
                <p className="text-sm text-slate-400">Clear pass/review recommendations powered by LLM synthesis of behavioral logs.</p>
              </div>
            </li>
          </ul>
        </motion.div>

      </div>
    </section>
  );
}

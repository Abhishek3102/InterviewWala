import React from "react";
import { motion } from "framer-motion";
import { XCircle, CheckCircle2 } from "lucide-react";

const comparisons = [
  { feature: "Cheating Detection", old: "Passive / Manual review", new: "Real-time AI surveillance" },
  { feature: "Interview Style", old: "Static question banks", new: "Adaptive generative AI" },
  { feature: "Evaluation Speed", old: "Delayed human feedback", new: "Instant autonomous report" },
  { feature: "Trust Verification", old: "Subjective human feel", new: "Gaze + pose intelligence" },
];

export function WhyItFails() {
  return (
    <section className="py-24 relative z-10 bg-[#0B1120]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold font-sora text-white">
            Why We Are <span className="text-blue-400">Different</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto font-inter">
            Traditional platforms rely on passive monitoring and static questions. CipherEye AI actively fights back with autonomous intelligence.
          </p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto bg-[#050816] rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
        >
          <div className="grid grid-cols-3 bg-white/5 border-b border-white/10 p-6">
            <div className="col-span-1 font-semibold text-slate-400 uppercase tracking-wider text-sm">Capability</div>
            <div className="col-span-1 font-semibold text-slate-500 uppercase tracking-wider text-sm text-center">Traditional Platforms</div>
            <div className="col-span-1 font-semibold text-blue-400 uppercase tracking-wider text-sm text-center">CipherEye AI</div>
          </div>
          
          <div className="divide-y divide-white/5">
            {comparisons.map((item, idx) => (
              <div key={idx} className="grid grid-cols-3 p-6 items-center hover:bg-white/[0.02] transition-colors">
                <div className="col-span-1 text-white font-medium">{item.feature}</div>
                <div className="col-span-1 flex items-center justify-center gap-2 text-slate-500">
                  <XCircle className="w-4 h-4 text-red-500/50" />
                  <span className="text-sm">{item.old}</span>
                </div>
                <div className="col-span-1 flex items-center justify-center gap-2 text-blue-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-medium">{item.new}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

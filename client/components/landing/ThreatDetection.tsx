import React from "react";
import { motion } from "framer-motion";
import { Smartphone, Users, EyeOff, MicOff } from "lucide-react";

const threats = [
  {
    icon: <Smartphone className="w-5 h-5 text-pink-400" />,
    title: "Phone Usage",
    desc: "YOLOv8 detects mobile devices entering the camera frame.",
    color: "bg-pink-500",
  },
  {
    icon: <EyeOff className="w-5 h-5 text-cyan-400" />,
    title: "Looking Away",
    desc: "MediaPipe tracks iris vectors to ensure screen focus.",
    color: "bg-cyan-500",
  },
  {
    icon: <Users className="w-5 h-5 text-purple-400" />,
    title: "Multiple Faces",
    desc: "Haar Cascades instantly flag secondary persons.",
    color: "bg-purple-500",
  },
  {
    icon: <MicOff className="w-5 h-5 text-emerald-400" />,
    title: "Voice Anomalies",
    desc: "NLP detects whispers or background prompting.",
    color: "bg-emerald-500",
  },
];

export function ThreatDetection() {
  return (
    <section className="py-24 relative z-10 bg-[#050816] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium mb-4">
            Live Threat Intelligence
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-sora text-white">
            Unforgiving Anomaly Detection
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto font-inter">
            Our multi-modal sensory pipeline captures and logs suspicious behavior down to the millisecond.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {threats.map((threat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="flex gap-6 group"
            >
              <div className="shrink-0 relative">
                <div className={`w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center relative z-10 transition-transform group-hover:scale-110`}>
                  {threat.icon}
                </div>
                <div className={`absolute inset-0 blur-xl opacity-0 group-hover:opacity-20 transition-opacity ${threat.color}`} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2 font-sora">{threat.title}</h3>
                <p className="text-slate-400 leading-relaxed font-inter">{threat.desc}</p>
                
                {/* Mock Log Entry */}
                <div className="mt-4 bg-black/50 border border-slate-800 rounded p-2 text-xs font-mono text-slate-500 flex items-center gap-2">
                  <span className="text-slate-700">{`> `}</span>
                  <span className="text-red-400/80">WARN:</span>
                  <span>[00:14:32] EVENT_TRIGGERED - LOG_ID:894{idx}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

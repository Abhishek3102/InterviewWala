import React from "react";
import { motion } from "framer-motion";
import { Video, Cpu, Activity, BrainCircuit, FileSignature } from "lucide-react";

const flow = [
  { icon: <Video />, title: "Webcam Stream", label: "Raw Input" },
  { icon: <Cpu />, title: "OpenCV Processing", label: "Frame Analysis" },
  { icon: <Activity />, title: "Behavior Models", label: "Gaze, Pose, Objects" },
  { icon: <BrainCircuit />, title: "Gemini AI", label: "LLM Evaluation" },
  { icon: <FileSignature />, title: "Integrity Report", label: "Final Output" },
];

export function Architecture() {
  return (
    <section id="how-it-works" className="py-24 relative z-10 bg-[#0B1120] overflow-hidden border-y border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold font-sora text-white">
            AI Monitoring Pipeline
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto font-inter">
            A low-latency, multi-stage processing architecture ensuring real-time threat detection.
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto py-12">
          {/* Main Connector Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2 hidden md:block" />
          
          {/* Animated data flow */}
          <motion.div 
            animate={{ left: ["0%", "100%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute top-1/2 w-32 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent -translate-y-1/2 hidden md:block"
          />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4 relative z-10">
            {flow.map((node, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#1a1c23] border border-slate-700 shadow-xl flex items-center justify-center text-slate-300 mb-4 relative group">
                  {node.icon}
                  <div className="absolute inset-0 border border-blue-500/50 rounded-2xl opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
                </div>
                <div className="text-white font-semibold font-sora text-center text-sm">{node.title}</div>
                <div className="text-slate-500 text-xs font-mono mt-1 text-center">{node.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

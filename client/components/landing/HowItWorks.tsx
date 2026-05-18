import React from "react";
import { motion } from "framer-motion";
import { UserPlus, Camera, ScanFace, MessageSquare, AlertTriangle, FileCheck } from "lucide-react";

const steps = [
  { icon: <UserPlus />, title: "Candidate Starts", desc: "Secure login and identity verification." },
  { icon: <Camera />, title: "Sensors Activated", desc: "Webcam and microphone begin streaming." },
  { icon: <ScanFace />, title: "AI Monitors", desc: "Continuous behavioral and facial tracking." },
  { icon: <MessageSquare />, title: "Gemini Q&A", desc: "Dynamic question generation and speech analysis." },
  { icon: <AlertTriangle />, title: "Anomaly Detection", desc: "Real-time flagging of suspicious activities." },
  { icon: <FileCheck />, title: "Final Evaluation", desc: "Comprehensive technical and integrity report." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative z-10 bg-[#0B1120]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold font-space-grotesk text-white">
            How It Works
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            A seamless, highly secure pipeline from candidate onboarding to final evaluation.
          </p>
        </div>

        <div className="relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/50 to-blue-500/0 -translate-y-1/2" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 relative">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="flex flex-col items-center text-center relative z-10"
              >
                <div className="w-16 h-16 rounded-full bg-[#050816] border-2 border-blue-500/30 flex items-center justify-center text-blue-400 mb-4 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                  {step.icon}
                </div>
                <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                <p className="text-slate-400 text-xs">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import React from "react";
import { motion } from "framer-motion";

const technologies = [
  "OpenCV",
  "Gemini AI",
  "Flask",
  "YOLO",
  "Haar Cascades",
  "MediaPipe",
  "Deep Learning",
  "NLP",
];

export function TechStack() {
  return (
    <section id="tech-stack" className="py-24 relative z-10 bg-[#0B1120]">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold font-space-grotesk text-white mb-12">
          Powered By Advanced Technologies
        </h2>
        
        <div className="flex flex-wrap justify-center gap-4">
          {technologies.map((tech, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="px-6 py-3 rounded-full bg-[#050816] border border-slate-800 text-slate-300 font-medium hover:border-blue-500/50 hover:text-blue-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all cursor-default"
            >
              {tech}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

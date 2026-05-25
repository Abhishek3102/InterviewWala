import React from "react";
import { motion } from "framer-motion";
import { GraduationCap, Briefcase, Building2, Landmark, Award } from "lucide-react";

const sectors = [
  { icon: GraduationCap, title: "Universities", desc: "Remote examination integrity" },
  { icon: Briefcase, title: "Remote Hiring", desc: "Global talent verification" },
  { icon: Building2, title: "Enterprise", desc: "Internal employee assessments" },
  { icon: Landmark, title: "Government", desc: "Secure public sector recruitment" },
  { icon: Award, title: "Certifications", desc: "High-stakes credentialing" },
];

export function BuiltFor() {
  return (
    <section className="py-20 relative bg-[#02040a] border-t border-white/5 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/10 blur-[120px] pointer-events-none rounded-full" />
      
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold tracking-[0.2em] text-slate-500 uppercase">Engineered For Scale</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {sectors.map((sector, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="group flex flex-col items-center justify-center p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all cursor-default relative overflow-hidden"
            >
              {/* Hover Glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/0 to-blue-500/0 group-hover:from-blue-500/5 group-hover:to-blue-500/0 transition-colors" />
              
              <sector.icon className="w-8 h-8 text-slate-400 group-hover:text-blue-400 transition-colors mb-4" />
              <h3 className="text-white font-medium text-center mb-1">{sector.title}</h3>
              <p className="text-xs text-slate-500 text-center">{sector.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

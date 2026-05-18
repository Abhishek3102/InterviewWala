import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, Server, FileDigit } from "lucide-react";

const securityFeatures = [
  { icon: <Lock />, title: "End-to-End Encryption", desc: "All video streams and audio logs are AES-256 encrypted." },
  { icon: <Server />, title: "Edge Processing", label: "Minimal latency with decentralized model execution." },
  { icon: <FileDigit />, title: "GDPR Compliant", label: "Full candidate data privacy and auto-deletion policies." },
  { icon: <ShieldCheck />, title: "Zero Trust Architecture", label: "Strict access controls for recruiter dashboards." },
];

export function Security() {
  return (
    <section id="security" className="py-24 relative z-10 bg-[#050816] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
              Enterprise Trust
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-sora text-white mb-6 leading-tight">
              Privacy-Preserving <br /> Security Pipeline
            </h2>
            <p className="text-slate-400 font-inter text-lg leading-relaxed mb-8">
              We understand the sensitive nature of biometric data. TrustKernel is built from the ground up with military-grade encryption and privacy-first architectural choices.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-6">
              {securityFeatures.map((feat, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="text-emerald-400 shrink-0">{feat.icon}</div>
                  <div>
                    <h4 className="text-white font-semibold font-sora mb-1">{feat.title}</h4>
                    <p className="text-slate-500 text-sm">{feat.desc || feat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Glowing Video Visual */}
            <div className="absolute inset-0 bg-emerald-500/20 blur-[100px] rounded-full" />
            <div className="relative aspect-video border border-white/10 bg-white/[0.02] rounded-3xl backdrop-blur-sm overflow-hidden flex items-center justify-center group shadow-[0_0_50px_rgba(16,185,129,0.15)] transition-all duration-500 hover:border-emerald-500/30">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:30px_30px] z-10 pointer-events-none" />
              <video 
                src="/cheat_video.mp4" 
                className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-700"
                autoPlay 
                muted 
                loop 
                playsInline 
              />
              
              {/* Subtle inner shadow for depth */}
              <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)] z-10 pointer-events-none" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-3xl z-20 pointer-events-none" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Lock, Server, FileDigit, Shield } from "lucide-react";

const securityFeatures = [
  { icon: <Lock />, title: "End-to-End Encryption", desc: "All video streams and audio logs are AES-256 encrypted." },
  { icon: <Server />, title: "Edge Processing", desc: "Minimal latency with decentralized model execution." },
  { icon: <FileDigit />, title: "GDPR Compliant", desc: "Full candidate data privacy and auto-deletion policies." },
  { icon: <ShieldCheck />, title: "Zero Trust Architecture", desc: "Strict access controls for recruiter dashboards." },
];

export function Security() {
  const [binaryStream, setBinaryStream] = useState<string>("");

  useEffect(() => {
    const generateBinary = () => {
      let str = "";
      for (let i = 0; i < 200; i++) {
        str += Math.random() > 0.5 ? "1 " : "0 ";
      }
      setBinaryStream(str);
    };
    
    generateBinary();
    const interval = setInterval(generateBinary, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="security" className="py-24 relative z-10 bg-[#050816] border-t border-white/5 overflow-hidden">
      
      {/* Background Matrix Effect */}
      <div className="absolute inset-0 opacity-[0.03] text-emerald-500 font-mono text-xs overflow-hidden leading-none break-all pointer-events-none select-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="whitespace-nowrap">{binaryStream}</div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              <span className="tracking-wide uppercase">Enterprise Trust</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-sora text-white mb-6 leading-tight">
              Privacy-Preserving <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Security Pipeline</span>
            </h2>
            <p className="text-slate-400 font-inter text-lg leading-relaxed mb-8">
              We understand the sensitive nature of biometric data. CipherEye is built from the ground up with military-grade encryption and privacy-first architectural choices.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-6">
              {securityFeatures.map((feat, idx) => (
                <div key={idx} className="flex gap-4 group">
                  <div className="text-emerald-500/50 group-hover:text-emerald-400 transition-colors shrink-0 bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">{feat.icon}</div>
                  <div>
                    <h4 className="text-white font-semibold font-sora mb-1 group-hover:text-emerald-100 transition-colors">{feat.title}</h4>
                    <p className="text-slate-500 text-sm">{feat.desc}</p>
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
            <div className="relative aspect-[4/3] border border-emerald-500/20 bg-[#0a101d] rounded-2xl backdrop-blur-xl overflow-hidden flex items-center justify-center group shadow-[0_0_50px_rgba(16,185,129,0.1)] transition-all duration-500 hover:border-emerald-500/40">
              
              {/* Data Stream Overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
              
              {/* Animated Lock */}
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                <motion.div 
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="w-24 h-24 rounded-full border border-emerald-500/30 flex items-center justify-center bg-emerald-950/50 backdrop-blur-md shadow-[0_0_30px_rgba(16,185,129,0.2)]"
                >
                  <Lock className="w-10 h-10 text-emerald-400" />
                </motion.div>
                <div className="mt-6 flex flex-col items-center">
                  <div className="text-emerald-400 font-mono text-sm tracking-[0.2em] mb-1">AES-256-GCM</div>
                  <div className="text-emerald-500/60 font-mono text-xs">CONNECTION SECURED</div>
                </div>
              </div>

              {/* Encrypted Stream Representation */}
              <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-emerald-900/40 to-transparent flex items-end px-4 pb-4 overflow-hidden">
                <div className="w-full flex justify-between items-end gap-1 opacity-40">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: Math.random() * 40 + 10 }}
                      animate={{ height: Math.random() * 80 + 10 }}
                      transition={{ duration: 0.2, repeat: Infinity, repeatType: "mirror" }}
                      className="w-full bg-emerald-500 rounded-t-sm"
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

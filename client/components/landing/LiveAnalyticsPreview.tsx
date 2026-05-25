import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Terminal, Activity, CheckCircle2, AlertTriangle, Cpu } from "lucide-react";

export function LiveAnalyticsPreview() {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const logMessages = [
      "> INITIATING SECURE WEBSOCKET HANDSHAKE...",
      "> Handshake established. Latency: 42ms",
      "> Stream encryption: AES-256-GCM Active",
      "> Loading YOLOv8n object detection weights...",
      "> Weights loaded. Inference engine online.",
      "> [FRAME 001] Face detected. Confidence: 99.4%",
      "> [FRAME 042] Gaze: Center. Head Pose: Normal.",
      "> [FRAME 089] WARNING: Rapid head movement detected.",
      "> [FRAME 090] Resolving... False positive. Normalizing.",
      "> [FRAME 124] Audio transcript chunk processed.",
      "> [LLM] Generating context-aware follow-up question...",
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      setLogs(prev => {
        const newLogs = [...prev, logMessages[currentIndex]];
        if (newLogs.length > 6) newLogs.shift();
        return newLogs;
      });
      currentIndex = (currentIndex + 1) % logMessages.length;
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 relative overflow-hidden bg-[#02040a] border-y border-white/5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.05),transparent_70%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        {/* Left: Explainer */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Activity className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide uppercase">Real-Time Telemetry</span>
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-bold font-sora">
            Don't Just Record.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Analyze In Real-Time.</span>
          </h2>
          
          <p className="text-slate-400 text-lg leading-relaxed">
            Every frame and audio packet is parsed through our high-speed edge pipeline. 
            We log detections, process emotional subtext, and adapt interview questions dynamically—all securely within a sandboxed environment.
          </p>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <div className="text-3xl font-bold text-white">120<span className="text-blue-500 text-lg">ms</span></div>
              <div className="text-sm text-slate-500">Processing Latency</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-white">3<span className="text-emerald-500 text-lg">fps</span></div>
              <div className="text-sm text-slate-500">Optimal Inference Rate</div>
            </div>
          </div>
        </motion.div>

        {/* Right: Mock Terminal/Dashboard */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative rounded-2xl bg-black border border-white/10 shadow-[0_0_40px_rgba(37,99,235,0.1)] overflow-hidden"
        >
          {/* Terminal Header */}
          <div className="bg-[#0f111a] px-4 py-3 border-b border-white/5 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            <div className="ml-4 flex items-center gap-2 text-xs text-slate-500 font-mono">
              <Terminal className="w-3 h-3" />
              system_logs.sh
            </div>
          </div>

          {/* Terminal Body */}
          <div className="p-6 font-mono text-sm space-y-3 min-h-[250px]">
            {logs.map((log, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`${log.includes("WARNING") ? "text-yellow-400" : log.includes("LLM") ? "text-purple-400" : "text-emerald-400/90"}`}
              >
                {log}
              </motion.div>
            ))}
            <div className="w-2 h-4 bg-white/50 animate-pulse mt-2"></div>
          </div>

          {/* Overlay Stats */}
          <div className="absolute top-16 right-6 flex flex-col gap-3">
             <div className="bg-black/60 backdrop-blur border border-white/10 rounded-lg p-3 flex items-center gap-3 shadow-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="text-xs text-slate-400">Environment</div>
                  <div className="text-sm font-semibold text-white">Secure</div>
                </div>
             </div>
             <div className="bg-black/60 backdrop-blur border border-white/10 rounded-lg p-3 flex items-center gap-3 shadow-lg">
                <Cpu className="w-5 h-5 text-blue-400" />
                <div>
                  <div className="text-xs text-slate-400">AI Load</div>
                  <div className="text-sm font-semibold text-white">42%</div>
                </div>
             </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

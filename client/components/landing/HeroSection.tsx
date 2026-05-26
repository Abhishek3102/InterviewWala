import React from "react";
import { motion } from "framer-motion";
import { Play, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useSoundEffects } from "@/hooks/useSoundEffects";

export function HeroSection({ onStartInterview }: { onStartInterview: () => void }) {
  const { playSound } = useSoundEffects();
  return (
    <section className="relative min-h-screen flex items-center pt-24 pb-12 overflow-hidden z-10">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        {/* Left: Content */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-slate-300">Enterprise-Grade AI Proctoring</span>
          </div>
          
          <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold font-sora tracking-tight leading-[1.2]">
            <span className="text-white">Remote Interviews</span> <br />
            Were Never Designed <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-400 to-orange-400">
              To Be Trusted.
            </span>
          </h1>
          
          <p className="text-lg text-slate-400 max-w-xl font-inter leading-relaxed">
            CipherEye AI autonomously monitors behavioral integrity using gaze tracking, computer vision, and adaptive intelligence.
          </p>
          
          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Button 
              onMouseEnter={() => playSound('hover')}
              onClick={() => {
                playSound('click');
                onStartInterview();
              }}
              size="lg"
              className="group relative bg-blue-600 hover:bg-blue-500 hover:cursor-pointer text-white font-semibold rounded-full px-8 h-14 overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] border border-blue-400/50"
            >
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              <Play className="w-5 h-5 mr-2" />
              Start Live Interview
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="bg-white/5 hover:bg-white/10 border-white/10 hover:cursor-pointer text-white rounded-full px-8 h-14 transition-all duration-300 hover:border-white/20"
              onMouseEnter={() => playSound('hover')}
              onClick={() => {
                playSound('click');
                document.getElementById("architecture-modal")?.showModal();
              }}
            >
              Explore Architecture
            </Button>
          </div>
        </motion.div>

        {/* Right: Laptop Video Mockup */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="relative lg:h-[600px] flex flex-col items-center justify-center perspective-[2000px] pt-12 lg:translate-x-8 xl:translate-x-16"
        >
          {/* Entire Laptop Container */}
          <motion.div 
            whileHover={{ rotateY: -4, rotateX: 2 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="relative w-full max-w-[600px] transform-gpu"
          >
            {/* Screen Portion */}
            <div className="relative aspect-[16/10] bg-[#1a1c23] rounded-t-2xl border-[8px] border-b-4 border-[#2a2d36] shadow-2xl overflow-hidden z-10">
              {/* Webcam dot */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-black border border-slate-700 z-20 flex items-center justify-center">
                 <div className="w-0.5 h-0.5 rounded-full bg-green-500 animate-pulse" />
              </div>

              {/* Video Container */}
              <div className="relative w-full h-full bg-black overflow-hidden pt-2">
                <video 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="w-full h-full object-cover opacity-90"
                >
                  <source src="/interview_video.mp4" type="video/mp4" />
                </video>

                {/* Fake AI Overlays (simulating tracking) */}
                <div className="absolute inset-0 pointer-events-none border-[1px] border-cyan-500/30 m-4 rounded-sm" />
                <div className="absolute top-6 left-6 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] text-cyan-400 font-mono border border-cyan-500/30">
                  REC • 00:00:00
                </div>
                <div className="absolute bottom-6 right-6 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] text-emerald-400 font-mono border border-emerald-500/30">
                  INTEGRITY: 98.4%
                </div>
              </div>
            </div>

            {/* Laptop Base (Keyboard mimic) */}
            <div className="relative w-[110%] -ml-[5%] h-8 sm:h-12 bg-gradient-to-b from-[#3a3d46] to-[#1a1c23] rounded-b-xl rounded-t-[2px] shadow-[0_30px_60px_rgba(0,0,0,0.8)] border-t-2 border-slate-600 flex justify-center z-20">
              {/* Thumb notch (Trackpad indent) */}
              <div className="w-1/5 h-1.5 sm:h-2.5 bg-gradient-to-b from-[#2a2d36] to-[#1a1c23] rounded-b-md shadow-inner" />
              
              {/* Edge highlight line */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />
            </div>
            
          </motion.div>
          
          {/* Subtle reflection below laptop */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[80%] h-16 bg-blue-500/15 blur-2xl rounded-[100%] pointer-events-none" />
        </motion.div>
      </div>
    </section>
  );
}

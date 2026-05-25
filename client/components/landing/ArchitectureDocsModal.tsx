import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Network, Eye, ScanFace, BoxSelect, Server, Shield, Brain } from "lucide-react";
import { useSoundEffects } from "@/hooks/useSoundEffects";

export function ArchitectureDocsModal() {
  const { playSound } = useSoundEffects();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    
    // Play sound when opened
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'open' && dialog.open) {
          playSound('scan');
        }
      });
    });
    observer.observe(dialog, { attributes: true });
    
    return () => observer.disconnect();
  }, [playSound]);

  return (
    <dialog 
      id="architecture-modal" 
      ref={dialogRef}
      className="modal bg-black/80 backdrop-blur-md w-full h-full max-w-none max-h-none m-0 p-0 fixed inset-0 z-50 text-slate-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
           (e.target as HTMLDialogElement).close();
        }
      }}
    >
      <div className="w-full max-w-5xl bg-[#0a0f24] h-[90vh] mx-auto mt-[5vh] rounded-2xl border border-blue-500/30 shadow-[0_0_50px_rgba(37,99,235,0.15)] flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-black/40 backdrop-blur-md relative z-10">
          <div className="flex items-center gap-3">
            <Network className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-bold font-sora tracking-wide">CipherEye Architecture</h2>
          </div>
          <button 
            type="button"
            className="p-2 hover:bg-white/10 rounded-full transition-colors focus:outline-none"
            onClick={() => {
              playSound('click');
              dialogRef.current?.close();
            }}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cyberpunk Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-50"></div>

        {/* Content Area */}
        <div className="p-8 overflow-y-auto flex-1 space-y-12 relative z-10 scrollbar-thin scrollbar-thumb-blue-500/20 scrollbar-track-transparent">
          
          {/* Section 1: Overview */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="text-blue-400">01.</span> Overview
            </h3>
            <p className="text-slate-400 leading-relaxed max-w-4xl">
              CipherEye AI is an autonomous, real-time integrity monitoring pipeline designed for technical assessments. It streams client-side webcam feeds through a specialized WebSocket tunnel to a Flask processing cluster. Raw frames are evaluated simultaneously by computer vision heuristics (OpenCV) and deep learning models (YOLO, MediaPipe) at 3 frames per second to ensure computational efficiency while maintaining strict surveillance.
            </p>
          </section>

          {/* Section 2: Architecture Flow */}
          <section className="space-y-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="text-blue-400">02.</span> Pipeline Architecture
            </h3>
            <div className="bg-black/50 border border-white/10 rounded-xl p-6 font-mono text-sm text-cyan-300/80">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="p-4 border border-blue-500/30 rounded bg-blue-900/20 text-center w-full">Client (React)</div>
                <span className="hidden md:block">→ WS/WSS →</span>
                <span className="block md:hidden">↓</span>
                <div className="p-4 border border-emerald-500/30 rounded bg-emerald-900/20 text-center w-full">Flask API Hub</div>
                <span className="hidden md:block">→ Base64 →</span>
                <span className="block md:hidden">↓</span>
                <div className="p-4 border border-purple-500/30 rounded bg-purple-900/20 text-center w-full">OpenCV Matrix</div>
              </div>
              <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 border border-white/10 rounded text-center text-xs">Eye Tracking</div>
                <div className="p-3 border border-white/10 rounded text-center text-xs">Head Pose</div>
                <div className="p-3 border border-white/10 rounded text-center text-xs">YOLO Objects</div>
                <div className="p-3 border border-white/10 rounded text-center text-xs">Face Count</div>
              </div>
            </div>
          </section>

          {/* Section 3: Detection Modules */}
          <section className="space-y-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="text-blue-400">03.</span> Detection Modules
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3">
                <div className="flex items-center gap-3 text-emerald-400 mb-2">
                  <Eye className="w-5 h-5" />
                  <h4 className="font-medium">Gaze Tracking</h4>
                </div>
                <p className="text-sm text-slate-400">Utilizes facial landmark ratios to estimate relative pupil location. Highly relaxed center bounds (15%-85%) prevent false positives, strictly flagging extreme peripheral glances.</p>
              </div>
              <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3">
                <div className="flex items-center gap-3 text-rose-400 mb-2">
                  <ScanFace className="w-5 h-5" />
                  <h4 className="font-medium">Head Pose Estimation</h4>
                </div>
                <p className="text-sm text-slate-400">Implements 2D geometric ratio analysis of the nose relative to the eyes. Avoids complex 3D solvePnP calculations for robust, calibration-free detection.</p>
              </div>
              <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3">
                <div className="flex items-center gap-3 text-blue-400 mb-2">
                  <BoxSelect className="w-5 h-5" />
                  <h4 className="font-medium">Object Detection</h4>
                </div>
                <p className="text-sm text-slate-400">YOLOv8 Nano inference runs periodically (modulo 5 frames) to detect prohibited objects (smartphones, books, tablets) within the candidate's environment.</p>
              </div>
              <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3">
                <div className="flex items-center gap-3 text-purple-400 mb-2">
                  <Brain className="w-5 h-5" />
                  <h4 className="font-medium">Adaptive Intelligence</h4>
                </div>
                <p className="text-sm text-slate-400">Audio transcripts are analyzed in real-time by Google Gemini. Future questions are dynamically generated based on the candidate's previous answers.</p>
              </div>
            </div>
          </section>

          {/* Section 4: Performance & Security */}
          <section className="space-y-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="text-blue-400">04.</span> Performance & Privacy
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <ul className="space-y-3 text-sm text-slate-400 list-disc pl-5">
                <li><strong className="text-slate-300">Latency:</strong> Sub-120ms WebSocket roundtrip.</li>
                <li><strong className="text-slate-300">Throughput:</strong> 3 FPS analysis saves 90% bandwidth compared to full video streaming.</li>
                <li><strong className="text-slate-300">Resolution:</strong> Adaptive internal downscaling to 480p for ML inference.</li>
              </ul>
              <ul className="space-y-3 text-sm text-slate-400 list-disc pl-5">
                <li><strong className="text-slate-300">Local Processing:</strong> Video frames are analyzed in memory and instantly discarded.</li>
                <li><strong className="text-slate-300">Transport:</strong> End-to-end WSS/HTTPS encryption.</li>
                <li><strong className="text-slate-300">Isolation:</strong> Isolated asynchronous Python threads for each socket connection.</li>
              </ul>
            </div>
          </section>
          
        </div>
      </div>
    </dialog>
  );
}

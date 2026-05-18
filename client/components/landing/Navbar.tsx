import React from "react";
import { motion } from "framer-motion";
import { Eye, Shield, Activity, Menu } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export function Navbar({ onStartInterview }: { onStartInterview?: () => void }) {
  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4 bg-[#050816]/80 backdrop-blur-md border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="relative">
            <Eye className="w-8 h-8 text-blue-500" />
            <motion.div 
              className="absolute inset-0 bg-blue-500/20 blur-md rounded-full"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
          </div>
          <span className="text-xl font-bold font-sora tracking-wide text-white">
            Cipher<span className="text-cyan-400">Eye</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-blue-400 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-blue-400 transition-colors">How it Works</a>
          <a href="#tech-stack" className="hover:text-blue-400 transition-colors">Tech Stack</a>
          <a href="#security" className="hover:text-blue-400 transition-colors flex items-center gap-1">
            <Shield className="w-4 h-4" /> Security
          </a>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" passHref>
            <Button 
              variant="ghost" 
              className="hidden md:flex text-slate-300 hover:text-white hover:bg-white/5"
            >
              Login
            </Button>
          </Link>
          <Button 
            onClick={onStartInterview}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-full px-6 shadow-[0_0_15px_rgba(59,130,246,0.5)] border border-blue-400/30"
          >
            Demo
          </Button>
          <Button variant="ghost" className="md:hidden px-2">
            <Menu className="w-6 h-6 text-slate-300" />
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}

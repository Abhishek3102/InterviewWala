import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Eye, Shield, Activity, Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useSoundEffects } from "@/hooks/useSoundEffects";

export function Navbar({ onStartInterview }: { onStartInterview?: () => void }) {
  const { playSound } = useSoundEffects();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    setProfileImage(localStorage.getItem("cipher_profile_image"));
    setUserName(localStorage.getItem("cipher_user"));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("cipher_token");
    localStorage.removeItem("cipher_profile_image");
    localStorage.removeItem("cipher_user");
    setProfileImage(null);
    setUserName(null);
  };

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
          <a href="#features" onMouseEnter={() => playSound('hover')} className="hover:text-blue-400 transition-colors">Features</a>
          <a href="#tech-stack" onMouseEnter={() => playSound('hover')} className="hover:text-blue-400 transition-colors">Technology</a>
          <a href="#security" onMouseEnter={() => playSound('hover')} className="hover:text-blue-400 transition-colors flex items-center gap-1">
            <Shield className="w-4 h-4" /> Security
          </a>
          <button 
            onMouseEnter={() => playSound('hover')}
            onClick={() => {
              playSound('click');
              document.getElementById("architecture-modal")?.showModal();
            }} 
            className="hover:text-blue-400 transition-colors"
          >
            Documentation
          </button>
        </div>

        <div className="flex items-center gap-4">
          {profileImage ? (
            <div className="hidden md:flex items-center gap-3 bg-white/5 rounded-full p-1 pl-4 pr-4 border border-white/10">
              <Link href="/history" className="text-sm font-medium text-slate-300 hover:text-blue-400 mr-2 transition-colors">
                History
              </Link>
              <div className="w-8 h-8 rounded-full overflow-hidden border border-blue-500/50">
                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <span className="text-sm font-medium text-slate-200">{userName}</span>
              <button onClick={handleLogout} className="ml-2 text-slate-400 hover:text-red-400 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link href="/login" passHref>
              <Button 
                variant="ghost" 
                className="hidden md:flex text-slate-300 hover:text-white hover:bg-white/5"
              >
                Login
              </Button>
            </Link>
          )}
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

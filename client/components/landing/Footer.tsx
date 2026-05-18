import React from "react";
import { Eye, Github, Twitter, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#050816] border-t border-white/5 py-12 relative z-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="w-6 h-6 text-cyan-500" />
            <span className="text-xl font-bold font-sora text-white">
              Cipher<span className="text-cyan-400">Eye</span>
            </span>
          </div>
          <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
            Securing the machines that make decisions. Enterprise-grade AI surveillance and proctoring for modern remote assessments.
          </p>
          <div className="flex gap-4 pt-4">
            <a href="#" className="text-slate-500 hover:text-white transition-colors"><Github className="w-5 h-5" /></a>
            <a href="#" className="text-slate-500 hover:text-blue-400 transition-colors"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="text-slate-500 hover:text-blue-600 transition-colors"><Linkedin className="w-5 h-5" /></a>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Product</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="#features" className="hover:text-blue-400 transition-colors">Features</a></li>
            <li><a href="#how-it-works" className="hover:text-blue-400 transition-colors">How it works</a></li>
            <li><a href="#tech-stack" className="hover:text-blue-400 transition-colors">Technology</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Pricing</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Legal</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Cookie Policy</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Contact Us</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-white/5 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} CipherEye. All rights reserved.
      </div>
    </footer>
  );
}

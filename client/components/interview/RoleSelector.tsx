import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Database, BrainCircuit, LayoutTemplate } from 'lucide-react';

const roles = [
  { id: 'frontend', name: 'Frontend Developer', icon: LayoutTemplate, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { id: 'backend', name: 'Backend Developer', icon: Database, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 'fullstack', name: 'Full Stack Developer', icon: Code2, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { id: 'ml', name: 'Machine Learning Engineer', icon: BrainCircuit, color: 'text-rose-400', bg: 'bg-rose-500/10' },
];

interface RoleSelectorProps {
  onSelect: (role: string) => void;
}

export function RoleSelector({ onSelect }: RoleSelectorProps) {
  return (
    <div className="w-full max-w-4xl mx-auto p-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-4">Select Target Role</h2>
        <p className="text-gray-400">Choose the role you want to be interviewed for</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map((role, idx) => (
          <motion.button
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => onSelect(role.name)}
            className="group relative p-6 rounded-2xl border border-white/5 bg-[#0a101d] hover:bg-white/5 transition-all text-left overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role.bg} ${role.color}`}>
                <role.icon size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">{role.name}</h3>
                <p className="text-sm text-gray-500">AI optimized interview</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

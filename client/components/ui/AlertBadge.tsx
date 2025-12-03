import { AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

interface AlertBadgeProps {
  message: string;
}

export const AlertBadge = ({ message }: AlertBadgeProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-full text-red-200 text-sm font-medium shadow-lg backdrop-blur-sm"
    >
      <AlertTriangle className="w-4 h-4 text-red-400" />
      <span>{message}</span>
    </motion.div>
  );
};

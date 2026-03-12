
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Footer = () => {
  const { selectedPerfil, isSuperadmin } = useAuth();

  if (isSuperadmin && !selectedPerfil) {
    return (
      <motion.footer 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-0 right-0 p-3 z-40 pointer-events-none"
      >
        <div className="glass px-4 py-2 rounded-2xl shadow-lg border border-white/50 text-xs font-medium text-slate-500 flex items-center gap-2 backdrop-blur-md bg-white/40">
          <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          Admin Mode Active
        </div>
      </motion.footer>
    );
  }

  if (!selectedPerfil) return null;

  return (
    <motion.footer 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-0 right-0 p-4 z-40 pointer-events-none"
    >
      <div className="glass px-4 py-2 rounded-2xl shadow-xl border border-white/60 bg-white/70 backdrop-blur-xl flex items-center gap-3">
        <div className="relative">
          <UserCircle2 className="w-6 h-6 text-primary" />
          <div className="absolute inset-0 rounded-full border border-primary animate-led text-primary pointer-events-none" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-foreground leading-none mb-0.5">
            {selectedPerfil.nome}
          </span>
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider leading-none">
            {selectedPerfil.cargo}
          </span>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;

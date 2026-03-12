
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, UserCircle2, LogOut, ArrowRight, Clock } from 'lucide-react';
import PINValidationModal from '@/components/PINValidationModal';
import { motion, AnimatePresence } from 'framer-motion';

const PerfilSelectionModal = () => {
  const { currentUser, isSuperadmin, logout, selectedPerfil } = useAuth();
  const [perfis, setPerfis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPerfilModal, setSelectedPerfilModal] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSuperadmin || selectedPerfil) {
      navigate('/');
      return;
    }

    const fetchPerfisAndColabs = async () => {
      if (!currentUser?.id) return;
      
      setLoading(true);
      try {
        // Enforce strict user_id isolation on both queries
        const [perfisData, colabsData] = await Promise.all([
          supabase.from('perfis').select('*').eq('user_id', currentUser.id).eq('ativo', true),
          supabase.from('colaboradores').select('*').eq('user_id', currentUser.id).eq('ativo', true)
        ]);

        if (perfisData.error) throw perfisData.error;
        if (colabsData.error) throw colabsData.error;

        const date = new Date();
        const currentTime = date.getHours() * 60 + date.getMinutes();
        const colabs = colabsData.data || [];

        const filteredPerfis = (perfisData.data || []).filter(perfil => {
           const colab = colabs.find(c => c.perfil_id === perfil.id);
           
           if (colab && colab.controle_horario_ativo) {
             const [startH, startM] = (colab.horario_inicio || '00:00').split(':').map(Number);
             const [endH, endM] = (colab.horario_fim || '23:59').split(':').map(Number);
             const startTime = startH * 60 + startM;
             const endTime = endH * 60 + endM;
             
             if (startTime > endTime) {
                // cross-midnight shift (e.g. 20:00 to 04:00)
                return currentTime >= startTime || currentTime <= endTime;
             } else {
                return currentTime >= startTime && currentTime <= endTime;
             }
           }
           // if no strict time control active, show profile
           return true;
        });

        setPerfis(filteredPerfis);
      } catch (err) {
        console.error('Error fetching perfis:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPerfisAndColabs();
  }, [currentUser, isSuperadmin, selectedPerfil, navigate]);

  const getGradientForIndex = (index) => {
    const gradients = [
      'from-blue-500/20 to-purple-500/20 hover:from-blue-500/30 hover:to-purple-500/30 border-blue-500/30',
      'from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border-emerald-500/30',
      'from-orange-500/20 to-rose-500/20 hover:from-orange-500/30 hover:to-rose-500/30 border-orange-500/30',
      'from-indigo-500/20 to-cyan-500/20 hover:from-indigo-500/30 hover:to-cyan-500/30 border-indigo-500/30',
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#E0F2FE]/50 via-[#F3E8FF]/50 to-[#E0F2FE]/50 backdrop-blur-xl">
      <Dialog open={true} modal={true}>
        <DialogContent 
          className="sm:max-w-4xl border-0 shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl p-0 overflow-hidden" 
          hideCloseButton={true} 
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 pointer-events-none" />
          
          <div className="p-8 relative z-10">
            <DialogHeader className="mb-8 text-center">
              <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                <DialogTitle className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-2">
                  Selecione seu Perfil
                </DialogTitle>
                <DialogDescription className="text-lg text-slate-600 dark:text-slate-300 font-medium">
                  Clique no seu perfil para continuar
                </DialogDescription>
              </motion.div>
            </DialogHeader>
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground font-medium">Carregando perfis disponíveis...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-h-[60vh] overflow-y-auto p-2 pb-8">
                <AnimatePresence>
                  {perfis.map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.3 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Card 
                        className={`cursor-pointer h-full transition-all duration-300 rounded-3xl border-2 bg-gradient-to-br ${getGradientForIndex(i)} shadow-lg hover:shadow-2xl group overflow-hidden relative`}
                        onClick={() => setSelectedPerfilModal(p)}
                      >
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                        <CardContent className="p-8 flex flex-col items-center text-center relative z-10 h-full justify-center">
                          <div className="relative mb-5">
                            <UserCircle2 className="w-20 h-20 text-slate-700 dark:text-slate-200 drop-shadow-md" />
                            <div className="absolute inset-0 rounded-full border-2 border-white/50 animate-led pointer-events-none" />
                          </div>
                          
                          <h3 className="font-bold text-2xl mb-1 text-slate-800 dark:text-white truncate w-full" title={p.nome}>{p.nome}</h3>
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-4 truncate w-full" title={p.cargo}>{p.cargo}</p>
                          
                          <div className="mt-auto flex items-center justify-center w-full">
                            <span className={`text-xs px-4 py-1.5 rounded-full font-bold uppercase tracking-wider shadow-sm border ${
                              p.nivel === 'admin' 
                                ? 'bg-error/10 text-error border-error/20' 
                                : 'bg-primary/10 text-primary border-primary/20'
                            }`}>
                              {p.nivel}
                            </span>
                          </div>

                          <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-4 group-hover:translate-x-0 duration-300">
                            <div className="bg-white/50 rounded-full p-2 backdrop-blur-sm shadow-sm">
                              <ArrowRight className="w-4 h-4 text-slate-700" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {perfis.length === 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full flex flex-col items-center justify-center py-16 bg-white/40 rounded-3xl border-2 border-dashed border-slate-300 backdrop-blur-sm">
                    <Clock className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                    <p className="text-slate-700 text-xl font-bold mb-2">Nenhum perfil disponível no momento.</p>
                    <p className="text-sm text-slate-500 font-medium">Verifique seu horário de trabalho ou contate o administrador.</p>
                  </motion.div>
                )}
              </div>
            )}

            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="mt-6 flex justify-start pt-4 border-t border-slate-200/50"
            >
              <Button variant="ghost" onClick={logout} className="text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl px-6 font-bold">
                <LogOut className="w-4 h-4 mr-2" /> Sair do Sistema
              </Button>
            </motion.div>
          </div>
        </DialogContent>
      </Dialog>
      
      {selectedPerfilModal && (
        <PINValidationModal 
          isOpen={!!selectedPerfilModal} 
          onClose={() => setSelectedPerfilModal(null)} 
          perfil_id={selectedPerfilModal.id}
          perfil_data={selectedPerfilModal} 
        />
      )}
    </div>
  );
};

export default PerfilSelectionModal;

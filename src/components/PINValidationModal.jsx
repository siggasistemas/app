
import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const PINValidationModal = ({ isOpen, onClose, perfil_id, perfil_data }) => {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [locked, setLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  
  const inputRef = useRef(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { setSelectedPerfil } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setSuccess(false);
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    let interval = null;
    if (locked && lockTimer > 0) {
      interval = setInterval(() => {
        setLockTimer(prev => {
          if (prev <= 1) {
            setLocked(false);
            setError('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [locked, lockTimer]);

  useEffect(() => {
    if (pin.length === 4 && !loading && !locked) {
      handleValidate();
    }
  }, [pin]);

  const handleValidate = async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: rpcError } = await supabase.rpc('validar_pin_perfil', {
        p_perfil_id: perfil_id,
        p_pin_input: pin
      });

      if (rpcError) throw rpcError;

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          setSelectedPerfil(data.perfil);
          toast({ title: 'Sucesso', description: 'Acesso liberado.' });
          onClose();
          navigate('/');
        }, 800);
      } else {
        setPin('');
        setTimeout(() => inputRef.current?.focus(), 100);
        
        if (data.locked) {
          setLocked(true);
          setLockTimer(300);
          setError(data.message || 'Muitas tentativas. Tente novamente em 5 minutos.');
        } else {
          setAttemptsLeft(data.tentativas_restantes);
          setError(data.message || 'PIN inválido. Tente novamente.');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao validar PIN.');
      setPin('');
    } finally {
      if (!success) setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const renderPinBoxes = () => {
    const boxes = [];
    for (let i = 0; i < 4; i++) {
      const isActive = pin.length === i;
      const isFilled = pin.length > i;
      
      let borderColor = 'border-slate-300 dark:border-slate-600';
      let shadow = '';
      
      if (success) {
        borderColor = 'border-success';
        shadow = 'shadow-[0_0_15px_rgba(16,185,129,0.5)]';
      } else if (error) {
        borderColor = 'border-error';
        shadow = 'shadow-[0_0_15px_rgba(239,68,68,0.5)]';
      } else if (isActive && !locked) {
        borderColor = 'border-primary';
        shadow = 'shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-led';
      }

      boxes.push(
        <motion.div 
          key={i}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.1 }}
          className={`w-16 h-20 rounded-2xl border-2 flex items-center justify-center bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm transition-all duration-300 ${borderColor} ${shadow}`}
          onClick={() => inputRef.current?.focus()}
        >
          <AnimatePresence>
            {isFilled && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className={`w-5 h-5 rounded-full ${success ? 'bg-success' : error ? 'bg-error' : 'bg-primary'}`}
              />
            )}
          </AnimatePresence>
        </motion.div>
      );
    }
    return boxes;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !locked && !success && onClose()}>
      <DialogContent className="sm:max-w-md" hideCloseButton={true} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="mb-6">
          <DialogTitle className="text-center text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            Olá, {perfil_data?.nome?.split(' ')[0]}
          </DialogTitle>
          <DialogDescription className="text-center text-base mt-2 font-medium">
            Digite seu PIN de 4 dígitos para acessar
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center py-4 space-y-8 relative">
          
          {/* Hidden Input for mobile keyboard support and accessibility */}
          <input
            ref={inputRef}
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              if (val.length <= 4 && !locked && !success) setPin(val);
            }}
            className="absolute opacity-0 -z-10 w-full h-full"
            autoComplete="off"
            disabled={loading || locked || success}
          />

          <div className="flex gap-4 relative z-10 cursor-text" onClick={() => inputRef.current?.focus()}>
            {renderPinBoxes()}
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex items-center text-sm px-4 py-3 rounded-xl max-w-full text-center font-bold ${
                  locked ? 'bg-error/20 text-error shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'text-error'
                }`}
              >
                {locked ? <Clock className="w-5 h-5 mr-2 flex-shrink-0 animate-pulse" /> : <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />}
                <span>
                  {error} 
                  {locked && lockTimer > 0 && <span className="ml-2 font-mono bg-error/20 px-2 py-1 rounded-md">{formatTime(lockTimer)}</span>}
                  {!locked && attemptsLeft !== null && attemptsLeft < 3 && (
                     <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${attemptsLeft === 1 ? 'bg-error/20 text-error' : 'bg-warning/20 text-warning'}`}>
                       {attemptsLeft} restantes
                     </span>
                  )}
                </span>
              </motion.div>
            )}
            
            {success && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center text-success font-bold text-lg bg-success/10 px-6 py-3 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <CheckCircle2 className="w-6 h-6 mr-2" />
                Acesso Autorizado!
              </motion.div>
            )}
            
            {loading && !success && !error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center text-primary font-medium">
                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Verificando...
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-center w-full mt-4">
            <Button 
              variant="ghost" 
              onClick={onClose} 
              disabled={loading || locked || success} 
              className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl"
            >
              Cancelar e Voltar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PINValidationModal;

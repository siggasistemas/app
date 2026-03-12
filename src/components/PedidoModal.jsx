
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Pizza, CupSoda, UtensilsCrossed, PackageOpen, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmacaoEnvioCozinhaModal from './ConfirmacaoEnvioCozinhaModal';

const CATEGORIES = [
  { id: 'Pizza', icon: Pizza, color: 'text-orange-500', bg: 'bg-orange-100', border: 'border-orange-200', hover: 'hover:border-orange-500' },
  { id: 'Bebida', icon: CupSoda, color: 'text-blue-500', bg: 'bg-blue-100', border: 'border-blue-200', hover: 'hover:border-blue-500' },
  { id: 'Porção', icon: UtensilsCrossed, color: 'text-amber-500', bg: 'bg-amber-100', border: 'border-amber-200', hover: 'hover:border-amber-500' },
  { id: 'Outro', icon: PackageOpen, color: 'text-slate-500', bg: 'bg-slate-100', border: 'border-slate-200', hover: 'hover:border-slate-500' },
];

const SABORES = ['Margherita', 'Quatro Queijos', 'Calabresa', 'Frango com Catupiry', 'Portuguesa', 'Napolitana'];
const TAMANHOS = ['Pequena', 'Média', 'Grande'];

const PedidoModal = ({ isOpen, onClose, mesaId, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [order, setOrder] = useState({
    categoria: '', tipo: '', quantidade: 1, divisao: '', tamanho: '', sabor1: '', sabor2: ''
  });
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  const { currentUser } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setOrder({ categoria: '', tipo: '', quantidade: 1, divisao: '', tamanho: '', sabor1: '', sabor2: '' });
      setShowConfirmModal(false);
    }
  }, [isOpen]);

  const handleBack = () => setStep(s => Math.max(1, s - 1));

  const selectCategory = (cat) => {
    setOrder({ ...order, categoria: cat, quantidade: 1 });
    if (cat === 'Pizza') setStep(2);
    else {
       setOrder(prev => ({ ...prev, tipo: 'Padrão' }));
       setStep(8); // Go straight to confirmation
    }
  };

  const selectType = (type) => {
    setOrder({ ...order, tipo: type });
    if (type === 'Rodízio') setStep(3); // 3a
    else setStep(4); // 3b -> division
  };

  const prepareSubmit = () => {
    setShowConfirmModal(true);
  };

  const confirmAndSubmitOrder = async () => {
    setShowConfirmModal(false);
    if (!currentUser?.id || !mesaId) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('pedidos').insert({
        user_id: currentUser.id,
        mesa_id: mesaId,
        categoria: order.categoria,
        tipo: order.tipo,
        quantidade: order.quantidade,
        detalhes: {
          divisao: order.divisao,
          tamanho: order.tamanho,
          sabores: [order.sabor1, order.sabor2].filter(Boolean)
        },
        status: 'Pendente'
      });

      if (error) throw error;
      
      toast({ title: "Sucesso!", description: "Pedido enviado para a cozinha." });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao enviar pedido." });
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="grid grid-cols-2 gap-4">
            {CATEGORIES.map(c => (
              <button 
                key={c.id} 
                onClick={() => selectCategory(c.id)}
                className={`flex flex-col items-center justify-center p-6 rounded-3xl border-2 ${c.border} ${c.bg} ${c.hover} transition-all duration-200 hover:scale-105 group`}
              >
                <c.icon className={`w-12 h-12 mb-3 ${c.color} group-hover:scale-110 transition-transform`} />
                <span className="text-lg font-black text-slate-700">{c.id}</span>
              </button>
            ))}
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-center mb-4 text-slate-800">Qual tipo de pizza?</h2>
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={() => selectType('Rodízio')} className="h-32 text-xl font-bold bg-white text-slate-800 border-4 border-slate-100 hover:border-orange-500 hover:bg-orange-50 rounded-3xl">Rodízio</Button>
              <Button onClick={() => selectType('À La Carte')} className="h-32 text-xl font-bold bg-white text-slate-800 border-4 border-slate-100 hover:border-orange-500 hover:bg-orange-50 rounded-3xl">À La Carte</Button>
            </div>
          </div>
        );
      case 3: // Rodízio amount
        return (
          <div className="flex flex-col items-center gap-6">
            <h2 className="text-2xl font-bold text-center text-slate-800">Quantos Rodízios?</h2>
            <div className="flex items-center gap-4">
              <Button variant="outline" className="w-16 h-16 rounded-full text-3xl" onClick={() => setOrder({...order, quantidade: Math.max(1, order.quantidade - 1)})}>-</Button>
              <span className="text-5xl font-black w-20 text-center text-slate-800">{order.quantidade}</span>
              <Button variant="outline" className="w-16 h-16 rounded-full text-3xl" onClick={() => setOrder({...order, quantidade: order.quantidade + 1})}>+</Button>
            </div>
            <Button onClick={prepareSubmit} className="w-full h-16 text-xl mt-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-bold">
              Enviar para Cozinha
            </Button>
          </div>
        );
      case 4: // À la carte - Inteira ou Meio a Meio
        return (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-center mb-4 text-slate-800">Inteira ou Meio a Meio?</h2>
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={() => { setOrder({...order, divisao: 'Inteira'}); setStep(5); }} className="h-24 text-xl font-bold bg-white text-slate-800 border-4 border-slate-100 hover:border-blue-500 hover:bg-blue-50 rounded-3xl">Inteira</Button>
              <Button onClick={() => { setOrder({...order, divisao: 'Meio a Meio'}); setStep(5); }} className="h-24 text-xl font-bold bg-white text-slate-800 border-4 border-slate-100 hover:border-blue-500 hover:bg-blue-50 rounded-3xl">Meio a Meio</Button>
            </div>
          </div>
        );
      case 5: // Tamanho
        return (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-center mb-4 text-slate-800">Qual tamanho?</h2>
            <div className="grid grid-cols-3 gap-3">
              {TAMANHOS.map(t => (
                 <Button key={t} onClick={() => { setOrder({...order, tamanho: t}); setStep(6); }} className="h-24 text-lg font-bold bg-white text-slate-800 border-4 border-slate-100 hover:border-purple-500 hover:bg-purple-50 rounded-2xl">{t}</Button>
              ))}
            </div>
          </div>
        );
      case 6: // Sabor 1
        return (
          <div className="flex flex-col gap-4">
             <h2 className="text-2xl font-bold text-center mb-2 text-slate-800">
               {order.divisao === 'Meio a Meio' ? '1º Sabor' : 'Sabor Principal'}
             </h2>
             <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
               {SABORES.map(s => (
                 <Button key={s} onClick={() => { 
                   setOrder({...order, sabor1: s}); 
                   if (order.divisao === 'Meio a Meio') setStep(7); else setStep(8); 
                 }} variant="outline" className="h-auto py-4 text-left justify-start font-bold border-2 hover:border-orange-500 hover:bg-orange-50 rounded-xl whitespace-normal text-slate-900">{s}</Button>
               ))}
             </div>
          </div>
        );
      case 7: // Sabor 2
        return (
          <div className="flex flex-col gap-4">
             <h2 className="text-2xl font-bold text-center mb-2 text-slate-800">2º Sabor</h2>
             <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
               {SABORES.filter(s => s !== order.sabor1).map(s => (
                 <Button key={s} onClick={() => { setOrder({...order, sabor2: s}); setStep(8); }} variant="outline" className="h-auto py-4 text-left justify-start font-bold border-2 hover:border-orange-500 hover:bg-orange-50 rounded-xl whitespace-normal text-slate-900">{s}</Button>
               ))}
             </div>
          </div>
        );
      case 8: // Confirmação
        return (
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black text-center text-slate-800">Confirmar Pedido</h2>
            
            <div className="bg-slate-50 w-full p-6 rounded-2xl border border-slate-200 space-y-2">
              <p className="text-lg font-medium text-slate-600">Categoria: <span className="font-bold text-slate-900">{order.categoria}</span></p>
              <p className="text-lg font-medium text-slate-600">Tipo: <span className="font-bold text-slate-900">{order.tipo}</span></p>
              
              {order.categoria !== 'Pizza' && (
                 <div className="flex items-center gap-4 mt-4 bg-white p-3 rounded-xl border border-slate-100">
                    <span className="text-lg font-bold text-slate-600">Qtd:</span>
                    <Button variant="outline" className="w-10 h-10 rounded-full text-xl" onClick={() => setOrder({...order, quantidade: Math.max(1, order.quantidade - 1)})}>-</Button>
                    <span className="text-2xl font-black w-10 text-center text-slate-800">{order.quantidade}</span>
                    <Button variant="outline" className="w-10 h-10 rounded-full text-xl" onClick={() => setOrder({...order, quantidade: order.quantidade + 1})}>+</Button>
                 </div>
              )}

              {order.divisao && <p className="text-lg font-medium text-slate-600">Divisão: <span className="font-bold text-slate-900">{order.divisao}</span></p>}
              {order.tamanho && <p className="text-lg font-medium text-slate-600">Tamanho: <span className="font-bold text-slate-900">{order.tamanho}</span></p>}
              {order.sabor1 && (
                <div className="pt-2 mt-2 border-t border-slate-200">
                  <p className="text-lg font-medium text-slate-600">Sabores:</p>
                  <ul className="list-disc pl-5 font-bold text-slate-900 text-lg">
                    <li>{order.sabor1}</li>
                    {order.sabor2 && <li>{order.sabor2}</li>}
                  </ul>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
              <Button onClick={() => setStep(1)} variant="outline" className="h-14 text-lg font-bold rounded-xl border-2">Voltar</Button>
              <Button onClick={prepareSubmit} disabled={loading} className="h-14 text-lg font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg">
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Enviar p/ Cozinha'}
              </Button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-lg bg-white rounded-[2rem] p-0 overflow-hidden shadow-2xl border-0">
          
          <div className="bg-slate-900 p-6 flex items-center justify-between text-white relative">
            {step > 1 && step < 8 && (
              <button onClick={handleBack} className="absolute left-4 p-2 hover:bg-white/10 rounded-full transition-colors text-white">
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <div className="w-full text-center">
              <DialogTitle className="text-xl font-bold tracking-wider uppercase text-slate-200">
                {step === 1 ? 'O que você quer?' : 'Montando Pedido'}
              </DialogTitle>
            </div>
          </div>

          {step < 8 && (
            <div className="flex justify-center gap-2 py-4 bg-slate-50 border-b border-slate-100">
              {[1,2,3,4,5,6,7].map(i => (
                  <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${i === step ? 'bg-orange-500 w-6' : i < step ? 'bg-orange-300' : 'bg-slate-200'}`} />
              ))}
            </div>
          )}

          <div className="p-6 md:p-8 min-h-[300px] flex flex-col justify-center bg-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmacaoEnvioCozinhaModal 
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={confirmAndSubmitOrder}
      />
    </>
  );
};

export default PedidoModal;

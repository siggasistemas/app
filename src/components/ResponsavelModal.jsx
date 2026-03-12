
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const ResponsavelModal = ({ isOpen, onClose, onConfirm, mesaId }) => {
  const [nome, setNome] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setNome('');
    }
  }, [isOpen]);

  const handleConfirm = () => {
    const trimmed = nome.trim();
    if (!trimmed) {
      toast({ variant: "destructive", title: "Atenção", description: "Digite um nome." });
      return;
    }
    // As per task instructions, we treat this typed name as the responsavel_nome, 
    // and can pass null for ID or a dummy ID if required.
    onConfirm(null, trimmed);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm bg-white rounded-2xl p-6 text-center">
        <DialogHeader className="flex flex-col items-center mb-4">
          <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-4">
            <UserCheck className="w-8 h-8" />
          </div>
          <DialogTitle className="text-2xl font-bold text-slate-800">Digite o responsável pela mesa</DialogTitle>
          <p className="text-sm text-slate-500 mt-1">Identifique o cliente ou atendente.</p>
        </DialogHeader>
        
        <div className="py-6">
          <Input 
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={10}
            placeholder="Nome do cliente"
            className="w-full h-14 text-center text-2xl font-bold border-2 border-purple-200 rounded-xl focus:ring-purple-500 text-slate-900"
          />
          <p className="text-xs text-slate-400 mt-2 text-right">{nome.length}/10</p>
        </div>

        <DialogFooter className="sm:justify-center w-full mt-2">
          <Button onClick={handleConfirm} className="w-full h-14 text-lg font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg">
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ResponsavelModal;

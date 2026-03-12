
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChefHat } from 'lucide-react';

const ConfirmacaoEnvioCozinhaModal = ({ isOpen, onClose, onConfirm }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm bg-white rounded-3xl p-6 text-center">
        <DialogHeader className="flex flex-col items-center mb-2">
          <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4">
            <ChefHat className="w-8 h-8" />
          </div>
          <DialogTitle className="text-2xl font-black text-slate-800 leading-tight">
            Confirma o envio<br/>para Cozinha?
          </DialogTitle>
        </DialogHeader>
        
        <DialogFooter className="flex-row justify-center gap-3 w-full mt-6">
          <Button onClick={onClose} variant="outline" className="flex-1 h-14 text-lg font-bold rounded-xl border-2 border-slate-200 text-slate-600">
            Não
          </Button>
          <Button onClick={onConfirm} className="flex-1 h-14 text-lg font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg">
            Sim
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmacaoEnvioCozinhaModal;

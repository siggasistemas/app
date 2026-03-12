
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';

const MensagemPedidoEnviadoCaixaModal = ({ isOpen, onClose }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm bg-white rounded-3xl p-6 text-center">
        <DialogHeader className="flex flex-col items-center mb-2">
          <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <DialogTitle className="text-2xl font-black text-slate-800 leading-tight">
            Pedido enviado para o caixa
          </DialogTitle>
          <p className="text-slate-500 font-medium mt-3">A venda foi criada e está aguardando pagamento.</p>
        </DialogHeader>
        
        <DialogFooter className="sm:justify-center w-full mt-6">
          <Button onClick={onClose} className="w-full h-14 text-lg font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-lg">
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MensagemPedidoEnviadoCaixaModal;

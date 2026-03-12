
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users } from 'lucide-react';

const OcuparMesaModal = ({ isOpen, onClose, onConfirm }) => {
  const [numPessoas, setNumPessoas] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setNumPessoas(1);
    }
  }, [isOpen]);

  const handleConfirm = () => {
    onConfirm(numPessoas);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm bg-white rounded-2xl p-6 text-center">
        <DialogHeader className="flex flex-col items-center mb-4">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <Users className="w-8 h-8" />
          </div>
          <DialogTitle className="text-2xl font-bold text-slate-800">Quantas pessoas?</DialogTitle>
          <p className="text-sm text-slate-500 mt-1">Informe a quantidade de pessoas na mesa.</p>
        </DialogHeader>
        
        <div className="py-6 flex flex-col items-center">
          <Label className="sr-only">Número de Pessoas</Label>
          <div className="flex items-center justify-center gap-4">
            <Button 
              variant="outline" 
              className="w-14 h-14 rounded-full text-2xl font-bold"
              onClick={() => setNumPessoas(Math.max(1, numPessoas - 1))}
            >
              -
            </Button>
            <Input 
              type="number" 
              min="1" 
              max="50"
              value={numPessoas}
              onChange={(e) => setNumPessoas(parseInt(e.target.value) || 1)}
              className="w-24 h-16 text-center text-3xl font-bold border-2 border-blue-200 rounded-2xl focus-visible:ring-blue-500"
            />
            <Button 
              variant="outline" 
              className="w-14 h-14 rounded-full text-2xl font-bold"
              onClick={() => setNumPessoas(numPessoas + 1)}
            >
              +
            </Button>
          </div>
        </div>

        <DialogFooter className="sm:justify-center w-full mt-4">
          <Button onClick={handleConfirm} className="w-full h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg">
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OcuparMesaModal;

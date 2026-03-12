
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';

const EditPINModal = ({ isOpen, onClose, perfil, onSaveSuccess }) => {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    if (pin.length !== 4) {
      toast({ variant: "destructive", title: "Erro", description: "O PIN deve conter exatamente 4 dígitos." });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('atualizar_pin_perfil', {
        p_perfil_id: perfil.id,
        p_novo_pin: pin
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast({ title: "Sucesso", description: "PIN atualizado com sucesso." });
      onSaveSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Erro", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar PIN de {perfil?.nome}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-2 text-sm bg-slate-50 p-3 rounded-md">
            <div><span className="font-semibold">Nome:</span> {perfil?.nome}</div>
            <div><span className="font-semibold">Cargo:</span> {perfil?.cargo}</div>
            <div><span className="font-semibold">Nível:</span> {perfil?.nivel}</div>
          </div>

          <div className="space-y-2 mt-4">
            <Label>Novo PIN (4 dígitos)</Label>
            <Input 
              type="password" 
              maxLength={4}
              value={pin} 
              onChange={e => setPin(e.target.value.replace(/[^0-9]/g, ''))} 
              className="font-mono tracking-widest text-2xl h-14"
              placeholder="••••"
              autoComplete="off"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button onClick={handleSave} disabled={loading || pin.length !== 4}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Salvar PIN
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditPINModal;


import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const CreatePerfilModal = ({ isOpen, onClose, onSaveSuccess }) => {
  const { currentUser, isSuperadmin } = useAuth();
  const [nome, setNome] = useState('');
  const [cargo, setCargo] = useState('');
  const [nivel, setNivel] = useState('usuario');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    if (!nome || !cargo || !pin || !confirmPin) {
      toast({ variant: "destructive", title: "Erro", description: "Preencha todos os campos" });
      return;
    }

    if (pin !== confirmPin) {
      toast({ variant: "destructive", title: "Erro", description: "Os PINs não coincidem" });
      return;
    }

    if (pin.length < 4) {
      toast({ variant: "destructive", title: "Erro", description: "O PIN deve ter pelo menos 4 dígitos" });
      return;
    }

    if (!currentUser || !currentUser.id) {
      toast({ variant: "destructive", title: "Erro", description: "Usuário não autenticado" });
      return;
    }

    setSaving(true);
    try {
      // Security: Ensure perfil is created for the current authenticated user only
      const { data, error } = await supabase.rpc('criar_perfil', {
        p_user_id: currentUser.id, // Always use authenticated user's ID
        p_nome: nome,
        p_cargo: cargo,
        p_nivel: nivel,
        p_pin: pin
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.message || 'Falha ao criar perfil');
      }

      toast({ title: "Sucesso", description: "Perfil criado com sucesso!" });
      onSaveSuccess();
      handleClose();
    } catch (err) {
      console.error('[CreatePerfilModal] Error creating perfil:', err);
      toast({ variant: "destructive", title: "Erro", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setNome('');
    setCargo('');
    setNivel('usuario');
    setPin('');
    setConfirmPin('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Criar Novo Perfil</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome do Perfil</Label>
            <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Gerente Noturno" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cargo">Cargo</Label>
            <Input id="cargo" value={cargo} onChange={(e) => setCargo(e.target.value)} placeholder="Ex: Gerente" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nivel">Nível de Acesso</Label>
            <Select value={nivel} onValueChange={setNivel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="usuario">Usuário</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pin">PIN (4 dígitos ou mais)</Label>
            <Input id="pin" type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="••••" maxLength={6} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPin">Confirmar PIN</Label>
            <Input id="confirmPin" type="password" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} placeholder="••••" maxLength={6} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Salvando...</> : 'Criar Perfil'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePerfilModal;

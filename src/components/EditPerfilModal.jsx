
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { validatePerfilOwnership } from '@/lib/apiValidation';
import { Loader2 } from 'lucide-react';

const EditPerfilModal = ({ isOpen, onClose, perfil, onSaveSuccess }) => {
  const { currentUser, isSuperadmin } = useAuth();
  const [nome, setNome] = useState('');
  const [cargo, setCargo] = useState('');
  const [nivel, setNivel] = useState('usuario');
  const [ativo, setAtivo] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (perfil) {
      // Security: Validate ownership before allowing edits
      if (!isSuperadmin && !validatePerfilOwnership(currentUser?.id, perfil.user_id)) {
        toast({ 
          variant: "destructive", 
          title: "Acesso Negado", 
          description: "Você não tem permissão para editar este perfil" 
        });
        onClose();
        return;
      }

      setNome(perfil.nome || '');
      setCargo(perfil.cargo || '');
      setNivel(perfil.nivel || 'usuario');
      setAtivo(perfil.ativo ?? true);
    }
  }, [perfil, currentUser, isSuperadmin, toast, onClose]);

  const handleSave = async () => {
    if (!nome || !cargo) {
      toast({ variant: "destructive", title: "Erro", description: "Preencha todos os campos obrigatórios" });
      return;
    }

    // Security: Re-validate ownership before saving
    if (!isSuperadmin && !validatePerfilOwnership(currentUser?.id, perfil.user_id)) {
      toast({ 
        variant: "destructive", 
        title: "Acesso Negado", 
        description: "Você não tem permissão para editar este perfil" 
      });
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase.rpc('atualizar_perfil', {
        p_perfil_id: perfil.id,
        p_nome: nome,
        p_cargo: cargo,
        p_nivel: nivel,
        p_ativo: ativo
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.message || 'Falha ao atualizar perfil');
      }

      toast({ title: "Sucesso", description: "Perfil atualizado com sucesso!" });
      onSaveSuccess();
      onClose();
    } catch (err) {
      console.error('[EditPerfilModal] Error updating perfil:', err);
      toast({ variant: "destructive", title: "Erro", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Editar Perfil</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-nome">Nome do Perfil</Label>
            <Input id="edit-nome" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-cargo">Cargo</Label>
            <Input id="edit-cargo" value={cargo} onChange={(e) => setCargo(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-nivel">Nível de Acesso</Label>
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
          <div className="flex items-center justify-between py-2">
            <Label htmlFor="edit-ativo">Perfil Ativo</Label>
            <Switch id="edit-ativo" checked={ativo} onCheckedChange={setAtivo} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Salvando...</> : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditPerfilModal;

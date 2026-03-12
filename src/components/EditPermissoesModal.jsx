
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { validatePerfilOwnership } from '@/lib/apiValidation';
import { Loader2 } from 'lucide-react';

const AVAILABLE_PERMISSIONS = [
  { key: 'estoque_access', label: 'Estoque', description: 'Gerenciar estoque e produtos' },
  { key: 'mesas_access', label: 'Mesas', description: 'Controlar mesas do salão' },
  { key: 'vendas_access', label: 'Vendas', description: 'Acessar módulo de vendas' },
  { key: 'perfis_access', label: 'Perfis', description: 'Gerenciar perfis de acesso' },
  { key: 'backup_access', label: 'Backup', description: 'Criar e restaurar backups' },
  { key: 'auditoria_access', label: 'Auditoria', description: 'Visualizar histórico de ações' },
  { key: 'colaboradores_access', label: 'Colaboradores', description: 'Gerenciar equipe e horários' }
];

const EditPermissoesModal = ({ isOpen, onClose, perfil, onSaveSuccess }) => {
  const { currentUser, isSuperadmin } = useAuth();
  const [permissions, setPermissions] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (perfil && isOpen) {
      if (!isSuperadmin && !validatePerfilOwnership(currentUser?.id, perfil.user_id)) {
        toast({ 
          variant: "destructive", 
          title: "Acesso Negado", 
          description: "Você não tem permissão para editar permissões deste perfil" 
        });
        onClose();
        return;
      }
      loadPermissions();
    }
  }, [perfil, isOpen, currentUser, isSuperadmin]);

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('obter_permissoes_perfil', {
        p_perfil_id: perfil.id
      });

      if (error) throw error;

      const permsObj = {};
      AVAILABLE_PERMISSIONS.forEach(perm => {
        permsObj[perm.key] = data?.permissoes?.includes(perm.key) || false;
      });

      setPermissions(permsObj);
    } catch (err) {
      console.error('[EditPermissoesModal] Error loading permissions:', err);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar permissões" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    if (!isSuperadmin && !validatePerfilOwnership(currentUser?.id, perfil.user_id)) {
      toast({ 
        variant: "destructive", 
        title: "Acesso Negado", 
        description: "Você não tem permissão para editar permissões deste perfil" 
      });
      return;
    }

    setSaving(true);
    try {
      const permArray = Object.entries(permissions).map(([chave, ativo]) => ({
        chave,
        ativo
      }));

      const { data, error } = await supabase.rpc('atualizar_permissoes_perfil', {
        p_perfil_id: perfil.id,
        p_permissoes: permArray
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.message || 'Falha ao atualizar permissões');
      }

      toast({ title: "Sucesso", description: "Permissões atualizadas com sucesso!" });
      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (err) {
      console.error('[EditPermissoesModal] Error updating permissions:', err);
      toast({ variant: "destructive", title: "Erro", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl bg-white border-blue-100 shadow-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">Permissões do Perfil</DialogTitle>
          <p className="text-sm text-gray-500 font-medium">Configurando acesso para: <span className="text-blue-600 font-bold">{perfil?.nome}</span></p>
        </DialogHeader>
        <div className="py-2">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
              {AVAILABLE_PERMISSIONS.map((perm) => (
                <div key={perm.key} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${permissions[perm.key] ? 'border-blue-200 bg-blue-50' : 'border-gray-100 bg-gray-50'}`}>
                  <div className="flex flex-col pr-2">
                    <Label htmlFor={perm.key} className={`font-bold cursor-pointer text-sm ${permissions[perm.key] ? 'text-blue-700' : 'text-gray-700'}`}>
                      {perm.label}
                    </Label>
                    <span className="text-[10px] text-gray-500 font-medium mt-0.5 leading-tight">{perm.description}</span>
                  </div>
                  <Switch 
                    id={perm.key} 
                    checked={permissions[perm.key] || false}
                    onCheckedChange={() => handleToggle(perm.key)}
                    className="data-[state=checked]:bg-blue-600 shadow-sm"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        <DialogFooter className="border-t border-gray-100 pt-4 mt-2">
          <Button variant="outline" onClick={onClose} disabled={saving || loading} className="border-gray-200 text-gray-600 hover:bg-gray-50 font-bold rounded-xl h-12 px-6">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving || loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-12 px-8 shadow-sm hover:shadow-md transition-all">
            {saving ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Salvando...</> : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditPermissoesModal;

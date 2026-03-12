
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';

const PermissionsModal = ({ isOpen, onClose, user, onSaveSuccess }) => {
  const [permissions, setPermissions] = useState({
    estoque_access: false,
    mesas_access: false,
    vendas_access: false,
    perfis_access: false,
    backup_access: false,
    auditoria_access: false,
    colaboradores_access: false
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const MODULES = [
    { key: 'estoque_access', label: 'Estoque' },
    { key: 'mesas_access', label: 'Mesas' },
    { key: 'vendas_access', label: 'Vendas' },
    { key: 'perfis_access', label: 'Perfis' },
    { key: 'backup_access', label: 'Backup' },
    { key: 'auditoria_access', label: 'Auditoria' },
    { key: 'colaboradores_access', label: 'Colaboradores' }
  ];

  useEffect(() => {
    if (isOpen && user?.user_id) {
      fetchPermissions();
    }
  }, [isOpen, user]);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_permissions')
        .select('*')
        .eq('user_id', user.user_id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setPermissions({
          estoque_access: !!data.estoque_access,
          mesas_access: !!data.mesas_access,
          vendas_access: !!data.vendas_access,
          perfis_access: !!data.perfis_access,
          backup_access: !!data.backup_access,
          auditoria_access: !!data.auditoria_access,
          colaboradores_access: !!data.colaboradores_access
        });
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar permissões",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user?.user_id) {
      toast({ variant: "destructive", title: "Erro", description: "ID de usuário ausente." });
      return;
    }

    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from('user_permissions')
        .select('id')
        .eq('user_id', user.user_id)
        .single();

      let error;
      if (existing) {
        const { error: updateError } = await supabase
          .from('user_permissions')
          .update({
            ...permissions,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.user_id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('user_permissions')
          .insert({
            user_id: user.user_id,
            email: user.email,
            ...permissions,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        error = insertError;
      }

      if (error) throw error;

      toast({ title: "Sucesso", description: "Permissões atualizadas com sucesso." });
      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving permissions:', error);
      toast({ variant: "destructive", title: "Erro ao salvar", description: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (key) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-white rounded-2xl shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">Permissões de {user?.email}</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
              {MODULES.map((mod) => (
                <div key={mod.key} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${permissions[mod.key] ? 'border-blue-200 bg-blue-50' : 'border-gray-100 bg-gray-50'}`}>
                  <Label htmlFor={mod.key} className={`font-bold cursor-pointer text-sm flex-1 ${permissions[mod.key] ? 'text-blue-700' : 'text-gray-700'}`}>
                    {mod.label}
                  </Label>
                  <Switch
                    id={mod.key}
                    checked={permissions[mod.key]}
                    onCheckedChange={() => handleToggle(mod.key)}
                    className="data-[state=checked]:bg-blue-600 shadow-sm"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
              <Button variant="outline" onClick={onClose} disabled={saving} className="rounded-xl font-bold px-6 border-gray-200">
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold px-8 shadow-sm">
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Salvar Alterações
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PermissionsModal;

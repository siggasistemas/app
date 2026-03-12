
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, AlertTriangle, Trash2 } from 'lucide-react';

const EditColaboradorModal = ({ isOpen, onClose, onSuccess, colaborador }) => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [perfis, setPerfis] = useState([]);
  
  const [formData, setFormData] = useState({
    perfil_id: '', nome: '', funcao: '', data_admissao: '',
    horario_inicio: '08:00', horario_fim: '18:00',
    controle_horario_ativo: false, ativo: true
  });
  
  const [confirmedWarning, setConfirmedWarning] = useState(false);

  useEffect(() => {
    if (isOpen && colaborador) {
      fetchPerfis();
      setFormData({
        perfil_id: colaborador.perfil_id || '',
        nome: colaborador.nome || '',
        funcao: colaborador.funcao || '',
        data_admissao: colaborador.data_admissao || '',
        horario_inicio: colaborador.horario_inicio ? colaborador.horario_inicio.substring(0,5) : '08:00',
        horario_fim: colaborador.horario_fim ? colaborador.horario_fim.substring(0,5) : '18:00',
        controle_horario_ativo: colaborador.controle_horario_ativo || false,
        ativo: colaborador.ativo !== false
      });
      setConfirmedWarning(colaborador.controle_horario_ativo);
    }
  }, [isOpen, colaborador]);

  const fetchPerfis = async () => {
    try {
      const { data, error } = await supabase.from('perfis').select('id, nome, cargo').eq('user_id', currentUser.id);
      if (!error) setPerfis(data || []);
    } catch (err) {}
  };

  const handleSave = async () => {
    if (!formData.nome || !formData.perfil_id || !formData.horario_inicio || !formData.horario_fim) {
      toast({ variant: "destructive", title: "Atenção", description: "Preencha todos os campos obrigatórios." });
      return;
    }

    if (formData.controle_horario_ativo && !confirmedWarning) {
      toast({ variant: "destructive", title: "Atenção", description: "Você precisa confirmar a ciência do bloqueio de horário." });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('colaboradores').update({
        perfil_id: formData.perfil_id,
        nome: formData.nome,
        funcao: formData.funcao,
        data_admissao: formData.data_admissao || null,
        horario_inicio: formData.horario_inicio,
        horario_fim: formData.horario_fim,
        controle_horario_ativo: formData.controle_horario_ativo,
        ativo: formData.ativo
      }).eq('id', colaborador.id);

      if (error) throw error;
      toast({ title: "Sucesso", description: "Colaborador atualizado." });
      onSuccess();
      onClose();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao atualizar colaborador." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Deseja realmente excluir este colaborador? Esta ação não pode ser desfeita.')) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('colaboradores').delete().eq('id', colaborador.id);
      if (error) throw error;
      toast({ title: "Sucesso", description: "Colaborador removido." });
      onSuccess();
      onClose();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao excluir colaborador." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">Editar Colaborador</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto px-1">
          <div className="space-y-2">
            <Label className="text-gray-700 font-bold">Perfil Associado *</Label>
            <Select value={formData.perfil_id} onValueChange={(val) => setFormData({...formData, perfil_id: val})}>
              <SelectTrigger className="border-gray-200 focus:ring-blue-500 rounded-xl">
                <SelectValue placeholder="Selecione um perfil" />
              </SelectTrigger>
              <SelectContent>
                {perfis.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.nome} ({p.cargo})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700 font-bold">Nome Completo *</Label>
              <Input 
                value={formData.nome} 
                onChange={(e) => setFormData({...formData, nome: e.target.value})} 
                className="border-gray-200 focus:ring-blue-500 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700 font-bold">Função</Label>
              <Input 
                value={formData.funcao} 
                onChange={(e) => setFormData({...formData, funcao: e.target.value})} 
                className="border-gray-200 focus:ring-blue-500 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700 font-bold">Data de Admissão</Label>
            <Input 
              type="date" 
              value={formData.data_admissao} 
              onChange={(e) => setFormData({...formData, data_admissao: e.target.value})} 
              className="border-gray-200 focus:ring-blue-500 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
             <div className="col-span-2 mb-2 flex items-center justify-between">
                <div>
                  <Label className="text-gray-900 font-bold text-base">Controle de Horário</Label>
                  <p className="text-xs text-gray-500 font-medium">Restringir acesso ao sistema fora do horário</p>
                </div>
                <Switch 
                  checked={formData.controle_horario_ativo} 
                  onCheckedChange={(val) => {
                    setFormData({...formData, controle_horario_ativo: val});
                    if(!val) setConfirmedWarning(false);
                  }} 
                  className="data-[state=checked]:bg-blue-600"
                />
             </div>
             
             <div className="space-y-2">
                <Label className="text-gray-700 font-bold">Horário Início *</Label>
                <Input 
                  type="time" 
                  value={formData.horario_inicio} 
                  onChange={(e) => setFormData({...formData, horario_inicio: e.target.value})} 
                  className="border-gray-200 rounded-xl"
                  disabled={!formData.controle_horario_ativo}
                />
             </div>
             <div className="space-y-2">
                <Label className="text-gray-700 font-bold">Horário Fim *</Label>
                <Input 
                  type="time" 
                  value={formData.horario_fim} 
                  onChange={(e) => setFormData({...formData, horario_fim: e.target.value})} 
                  className="border-gray-200 rounded-xl"
                  disabled={!formData.controle_horario_ativo}
                />
             </div>
          </div>

          {formData.controle_horario_ativo && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex flex-col gap-3">
              <div className="flex items-start gap-2 text-amber-800">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-bold">
                  ⚠️ Atenção, tenha ciência de que o perfil não poderá acessar o sistema fora do horário de trabalho estipulado. Deseja confirmar?
                </p>
              </div>
              <div className="flex items-center space-x-2 pl-7">
                <Checkbox 
                  id="confirm-warning-edit" 
                  checked={confirmedWarning} 
                  onCheckedChange={(checked) => setConfirmedWarning(checked)} 
                />
                <label htmlFor="confirm-warning-edit" className="text-sm font-medium leading-none text-amber-900 cursor-pointer">
                  Entendo e confirmo
                </label>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl mt-2">
            <Label className="text-gray-700 font-bold cursor-pointer" htmlFor="ativo-switch-edit">Colaborador Ativo</Label>
            <Switch 
              id="ativo-switch-edit"
              checked={formData.ativo} 
              onCheckedChange={(val) => setFormData({...formData, ativo: val})} 
              className="data-[state=checked]:bg-green-500"
            />
          </div>
        </div>

        <DialogFooter className="mt-4 flex sm:justify-between">
          <Button variant="ghost" onClick={handleDelete} disabled={loading || deleting} className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl font-bold px-4">
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />} Excluir
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={loading || deleting} className="rounded-xl font-bold">Cancelar</Button>
            <Button onClick={handleSave} disabled={loading || deleting} className="rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} Salvar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditColaboradorModal;

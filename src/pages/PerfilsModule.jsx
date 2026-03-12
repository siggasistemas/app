
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, KeyRound, ShieldCheck, Search, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import CreatePerfilModal from '@/components/CreatePerfilModal';
import EditPerfilModal from '@/components/EditPerfilModal';
import EditPINModal from '@/components/EditPINModal';
import EditPermissoesModal from '@/components/EditPermissoesModal';
import { motion } from 'framer-motion';

const PerfilsModule = () => {
  const { currentUser, isSuperadmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [perfis, setPerfis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [createModal, setCreateModal] = useState(false);
  const [editPerfil, setEditPerfil] = useState(null);
  const [editPinPerfil, setEditPinPerfil] = useState(null);
  const [editPermsPerfil, setEditPermsPerfil] = useState(null);
  
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [isAuthenticated, currentUser, navigate]);

  const fetchData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.from('perfis').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setPerfis(data || []);
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar perfis" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (perfil) => {
    try {
      const { error } = await supabase.rpc('atualizar_perfil', {
        p_perfil_id: perfil.id, p_nome: perfil.nome, p_cargo: perfil.cargo, p_nivel: perfil.nivel, p_ativo: !perfil.ativo
      });
      if (error) throw error;
      fetchData();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao atualizar perfil" });
    }
  };

  const handleDelete = async (perfil) => {
    if (!confirm('Deseja realmente excluir este perfil?')) return;
    try {
      const { error } = await supabase.from('perfis').delete().eq('id', perfil.id);
      if (error) throw error;
      toast({ title: "Excluído", description: "Perfil removido com sucesso." });
      fetchData();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao remover perfil." });
    }
  };

  const filteredPerfis = perfis.filter(p => p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || (p.cargo && p.cargo.toLowerCase().includes(searchTerm.toLowerCase())));

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F9FAFB] py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-pink-100 text-pink-600 rounded-xl">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Perfis de Acesso</h1>
              <p className="text-gray-500 font-medium">Gerencie o acesso da sua equipe</p>
            </div>
          </div>
          <div className="flex w-full md:w-auto gap-3 flex-col sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input 
                placeholder="Buscar perfis..." 
                className="pl-10 h-12 bg-white border-gray-200 rounded-xl shadow-sm focus:border-pink-500 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button onClick={() => setCreateModal(true)} className="bg-pink-600 hover:bg-pink-700 text-white h-12 px-6 rounded-xl shadow-sm hover:shadow-md font-bold transition-all whitespace-nowrap">
              <Plus className="w-5 h-5 mr-2" /> Novo Perfil
            </Button>
          </div>
        </div>

        {/* Perfis List Container */}
        <Card className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-pink-500" />
              Equipe Cadastrada
            </h3>
          </div>
          
          <CardContent className="p-0">
            <div className="divide-y divide-gray-50">
              {filteredPerfis.map((p, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  key={p.id} 
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-pink-50/30 transition-colors gap-4 ${!p.ativo ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl border-2 ${!p.ativo ? 'bg-gray-100 text-gray-500 border-gray-200' : 'bg-pink-100 text-pink-600 border-pink-200'}`}>
                      {p.nome.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className={`font-bold text-lg ${!p.ativo ? 'text-gray-500' : 'text-gray-900'}`}>{p.nome}</p>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${p.nivel === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                          {p.nivel}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 font-medium">{p.cargo || 'Sem cargo definido'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => setEditPermsPerfil(p)} title="Permissões" className="h-10 w-10 rounded-lg text-indigo-600 border-indigo-200 hover:bg-indigo-50">
                      <ShieldCheck className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => setEditPinPerfil(p)} title="Alterar PIN" className="h-10 w-10 rounded-lg text-amber-600 border-amber-200 hover:bg-amber-50">
                      <KeyRound className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => setEditPerfil(p)} title="Editar" className="h-10 w-10 rounded-lg text-blue-600 border-blue-200 hover:bg-blue-50">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDelete(p)} title="Excluir" className="h-10 w-10 rounded-lg text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    
                    <div className={`flex items-center gap-2 ml-2 pl-3 py-1.5 rounded-xl border ${p.ativo ? 'bg-green-50 border-green-100' : 'bg-gray-50 border-gray-100'}`}>
                      <Switch checked={p.ativo} onCheckedChange={() => handleToggleActive(p)} className="data-[state=checked]:bg-green-500" />
                      <span className="text-xs font-bold text-gray-500 uppercase w-12 text-center">{p.ativo ? 'Ativo' : 'Inativo'}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {!loading && filteredPerfis.length === 0 && (
                 <div className="py-16 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">Nenhum perfil encontrado.</p>
                 </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <CreatePerfilModal isOpen={createModal} onClose={() => setCreateModal(false)} onSaveSuccess={fetchData} />
      {editPerfil && <EditPerfilModal isOpen={!!editPerfil} onClose={() => setEditPerfil(null)} perfil={editPerfil} onSaveSuccess={fetchData} />}
      {editPinPerfil && <EditPINModal isOpen={!!editPinPerfil} onClose={() => setEditPinPerfil(null)} perfil={editPinPerfil} onSaveSuccess={fetchData} />}
      {editPermsPerfil && <EditPermissoesModal isOpen={!!editPermsPerfil} onClose={() => setEditPermsPerfil(null)} perfil={editPermsPerfil} onSaveSuccess={fetchData} />}
    </div>
  );
};

export default PerfilsModule;

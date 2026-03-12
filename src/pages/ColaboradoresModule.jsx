
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserSquare2, Search, Edit2, Loader2, Users, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import CreateColaboradorModal from '@/components/CreateColaboradorModal';
import EditColaboradorModal from '@/components/EditColaboradorModal';

const ColaboradoresModule = () => {
  const [colaboradores, setColaboradores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editColaborador, setEditColaborador] = useState(null);
  
  const { toast } = useToast();
  const { currentUser, isSuperadmin, isAuthenticated, temPermissao } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    if (!isSuperadmin && !temPermissao?.('colaboradores_access')) {
      navigate('/');
      return;
    }
    fetchColaboradores();
  }, [isAuthenticated, currentUser, isSuperadmin, temPermissao, navigate]);

  const fetchColaboradores = async () => {
    if (!currentUser?.id) return;
    
    setLoading(true);
    try {
      // Enforce strict user_id isolation via query
      let query = supabase.from('colaboradores').select('*, perfis(nome, cargo)').order('nome', { ascending: true });
      if (!isSuperadmin) {
        query = query.eq('user_id', currentUser.id);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      setColaboradores(data || []);
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar colaboradores." });
    } finally {
      setLoading(false);
    }
  };

  const filteredColaboradores = colaboradores.filter(c => 
    c.nome?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.funcao?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-10 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-xl shadow-sm">
              <UserSquare2 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Colaboradores</h1>
              <p className="text-gray-500 font-medium">Gerencie sua equipe e horários de trabalho</p>
            </div>
          </div>
          <div className="flex w-full md:w-auto gap-3 flex-col sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input 
                placeholder="Buscar colaboradores..." 
                className="pl-10 h-12 bg-white border-gray-200 rounded-xl shadow-sm focus:border-purple-500 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button onClick={() => setIsCreateOpen(true)} className="bg-purple-600 hover:bg-purple-700 text-white h-12 px-6 rounded-xl shadow-sm font-bold transition-all">
              Novo Colaborador +
            </Button>
          </div>
        </div>

        {/* Table Container */}
        <Card className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Nome</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Função / Perfil</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Admissão</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Horário</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-2" />
                      <span className="text-gray-500 font-medium">Carregando colaboradores...</span>
                    </td>
                  </tr>
                ) : filteredColaboradores.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <span className="font-medium text-lg">Nenhum colaborador encontrado.</span>
                    </td>
                  </tr>
                ) : (
                  filteredColaboradores.map((colab) => (
                    <tr key={colab.id} className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{colab.nome}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-800 font-medium">{colab.funcao || '-'}</div>
                        <div className="text-xs text-purple-600 font-bold">{colab.perfis?.nome || 'Sem perfil'}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        {colab.data_admissao ? new Date(colab.data_admissao).toLocaleDateString('pt-BR') : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-gray-800 font-mono text-xs bg-gray-100 px-2 py-1 rounded inline-block w-max mb-1 border border-gray-200">
                            {colab.horario_inicio?.substring(0,5)} - {colab.horario_fim?.substring(0,5)}
                          </span>
                          {colab.controle_horario_ativo ? (
                            <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Restrito
                            </span>
                          ) : (
                            <span className="text-[10px] text-gray-400 font-bold">Sem restrição</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border ${colab.ativo ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                          {colab.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setEditColaborador(colab)}
                          className="h-9 w-9 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <CreateColaboradorModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSuccess={fetchColaboradores} />
      {editColaborador && (
         <EditColaboradorModal isOpen={!!editColaborador} onClose={() => setEditColaborador(null)} colaborador={editColaborador} onSuccess={fetchColaboradores} />
      )}
    </div>
  );
};

export default ColaboradoresModule;


import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, Download, Trash2, RotateCcw, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const BackupModule = () => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const { toast } = useToast();
  const { currentUser, isAuthenticated, isSuperadmin, temPermissao } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    if (!isSuperadmin && !temPermissao?.('backup_access')) {
      navigate('/');
      return;
    }
    fetchBackups();
  }, [isAuthenticated, currentUser, navigate, isSuperadmin, temPermissao]);

  const fetchBackups = async () => {
    setLoading(true);
    try {
      // Ensure isolated fetching
      let query = supabase.from('backups').select('id, backup_name, file_size, status, created_at, user_id').order('created_at', { ascending: false });
      
      // If not superadmin, restrict visibility firmly to their own backups
      if (!isSuperadmin) {
        query = query.eq('user_id', currentUser.id);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setBackups(data || []);
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar backups." });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    setIsCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-backup', {
        body: JSON.stringify({ user_id: currentUser.id })
      });

      if (error) throw error;
      toast({ title: "Sucesso", description: "Backup isolado da sua conta criado com sucesso." });
      fetchBackups();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao criar backup." });
    } finally {
      setIsCreating(false);
    }
  };

  const handleRestore = async (backup) => {
    // Security check on client
    if (!isSuperadmin && backup.user_id !== currentUser.id) {
       toast({ variant: "destructive", title: "Acesso Negado", description: "Você só pode restaurar backups de sua própria conta." });
       return;
    }

    if (!confirm('ATENÇÃO: Restaurar um backup substituirá os dados atuais da sua conta. Deseja continuar?')) return;
    
    setIsRestoring(true);
    try {
      const { data, error } = await supabase.functions.invoke('restore-backup', {
        body: JSON.stringify({ backup_id: backup.id, user_id: currentUser.id })
      });

      if (error) throw error;
      toast({ title: "Sucesso", description: `Dados restaurados com sucesso. Registros: ${data?.restored_records_count || 0}` });
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao restaurar backup." });
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDelete = async (backup) => {
    if (!isSuperadmin && backup.user_id !== currentUser.id) {
        toast({ variant: "destructive", title: "Acesso Negado", description: "Backup de outro usuário." });
        return;
    }

    if (!confirm('Deseja excluir este backup permanentemente?')) return;
    try {
      const { error } = await supabase.from('backups').delete().eq('id', backup.id);
      if (error) throw error;
      toast({ title: "Excluído", description: "Backup removido." });
      fetchBackups();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao excluir." });
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-100 text-slate-600 rounded-xl shadow-sm">
              <Database className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Backup & Restauração</h1>
              <p className="text-gray-500 font-medium flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                Backup isolado da sua conta
              </p>
            </div>
          </div>
          <Button 
            onClick={handleCreateBackup} 
            disabled={isCreating}
            className="bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-xl h-12 px-6 shadow-sm transition-all"
          >
            {isCreating ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Database className="w-5 h-5 mr-2" />}
            {isCreating ? 'Criando Backup...' : 'Criar Backup da Conta'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <CardHeader className="bg-gray-50 border-b border-gray-100 pb-5 pt-6">
              <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Download className="w-6 h-6 text-slate-500" />
                Backups Disponíveis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {loading ? (
                  <div className="p-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-2" />
                    <span className="text-gray-500 font-medium">Buscando backups...</span>
                  </div>
                ) : backups.length === 0 ? (
                  <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                     <AlertCircle className="w-12 h-12 mb-3 text-gray-300" />
                     <p className="text-lg font-medium">Nenhum backup encontrado para esta conta.</p>
                  </div>
                ) : (
                  backups.map((backup) => (
                    <div key={backup.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50/50 transition-colors gap-4">
                      <div>
                        <p className="font-bold text-gray-800 text-lg">{backup.backup_name}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-sm font-medium text-gray-500">
                          <span>{new Date(backup.created_at).toLocaleString('pt-BR')}</span>
                          <span className="text-gray-300">•</span>
                          <span>{(backup.file_size / 1024).toFixed(2)} KB</span>
                          <span className="text-gray-300">•</span>
                          <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold uppercase tracking-wide border ${backup.status === 'completed' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                            {backup.status === 'completed' ? 'Concluído' : 'Em andamento'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          onClick={() => handleRestore(backup)}
                          disabled={isRestoring || backup.status !== 'completed'}
                          className="text-slate-700 hover:text-slate-900 border-gray-200 font-bold rounded-xl h-10 px-4"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Restaurar
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleDelete(backup)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 border-gray-200 rounded-xl h-10 w-10"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BackupModule;

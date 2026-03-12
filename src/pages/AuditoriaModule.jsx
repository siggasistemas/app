
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Activity, Search, Download, Filter, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuditoriaModule = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRows, setExpandedRows] = useState(new Set());
  const { toast } = useToast();
  const { currentUser, isSuperadmin, isAuthenticated, temPermissao } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    if (!isSuperadmin && !temPermissao?.('auditoria_access')) {
      navigate('/');
      return;
    }
    fetchLogs();
  }, [isAuthenticated, currentUser, navigate, isSuperadmin, temPermissao]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data: logsData, error: logsError } = await supabase
        .from('audit_logs')
        .select('*, ip_address')
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (logsError) throw logsError;

      const userIds = [...new Set(logsData.map(l => l.user_id).filter(Boolean))];
      let userMap = {};
      
      if (userIds.length > 0) {
         const { data: usersData } = await supabase
           .from('user_permissions')
           .select('user_id, email')
           .in('user_id', userIds);
           
         if (usersData) {
            usersData.forEach(u => {
               userMap[u.user_id] = u.email;
            });
         }
      }

      const mergedLogs = logsData.map(log => ({
        ...log,
        user_email: userMap[log.user_id] || log.user_id || 'Sistema'
      }));

      setLogs(mergedLogs);
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar logs." });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "auditoria_export.json");
    document.body.appendChild(downloadAnchorNode); 
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast({ title: "Sucesso", description: "Exportação concluída." });
  };

  const toggleRow = (id) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const filteredLogs = logs.filter(log => 
    log.action?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.module?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.ip_address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-cyan-100 text-cyan-600 rounded-xl shadow-sm">
              <Activity className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Auditoria & Logs</h1>
              <p className="text-gray-500 font-medium">Histórico completo de ações do sistema</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="bg-white border-gray-200 text-gray-700 font-bold rounded-xl h-11 shadow-sm">
              <Filter className="w-4 h-4 mr-2 text-gray-500" /> Filtros
            </Button>
            <Button onClick={handleExport} className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-xl h-11 shadow-sm transition-colors">
              <Download className="w-4 h-4 mr-2" /> Exportar JSON
            </Button>
          </div>
        </div>

        {/* Filters Container */}
        <Card className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
          <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
             <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input 
                  placeholder="Buscar ações, módulos, emails ou IP..." 
                  className="pl-10 h-11 border-gray-200 rounded-xl focus:ring-cyan-500 focus:border-cyan-500 bg-gray-50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
          </CardContent>
        </Card>

        {/* Logs Table Container */}
        <Card className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 w-10"></th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Data/Hora</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Usuário (Email)</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Ação</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">Módulo</th>
                  <th className="px-6 py-4 uppercase text-xs tracking-wider">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-cyan-500 mx-auto mb-2" />
                      <span className="text-gray-500 font-medium">Carregando logs...</span>
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      <Activity className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <span className="font-medium text-lg">Nenhum registro encontrado.</span>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <React.Fragment key={log.id}>
                      <tr className="hover:bg-cyan-50/30 transition-colors cursor-pointer" onClick={() => toggleRow(log.id)}>
                        <td className="px-6 py-4">
                          {expandedRows.has(log.id) ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 font-medium">
                          {new Date(log.created_at).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-800">
                           {log.user_email}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-100 text-cyan-800 uppercase tracking-wide border border-cyan-200">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-700 font-medium">{log.module}</td>
                        <td className="px-6 py-4 text-gray-500 text-xs font-mono">{log.ip_address || 'N/A'}</td>
                      </tr>
                      {expandedRows.has(log.id) && (
                        <tr className="bg-gray-50/80 border-t-0">
                          <td colSpan="6" className="px-6 py-6 border-b border-gray-100">
                            <div className="bg-white p-5 rounded-xl border border-gray-200 text-xs text-gray-700 font-mono overflow-x-auto shadow-inner">
                              <strong className="text-gray-900 block mb-2 font-sans text-sm">Detalhes da Ação:</strong>
                              <pre className="text-gray-600">{JSON.stringify(log.details, null, 2)}</pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-5 border-t border-gray-100 bg-gray-50 text-center text-sm font-medium text-gray-500">
             Mostrando {filteredLogs.length} registros
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AuditoriaModule;

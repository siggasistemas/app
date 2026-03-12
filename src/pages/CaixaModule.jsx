
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Wallet, Search, Clock, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import RecebimentoModal from '@/components/RecebimentoModal';

const CaixaModule = () => {
  const [vendas, setVendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pendente');
  const [selectedVenda, setSelectedVenda] = useState(null);
  
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    fetchVendas();
  }, [isAuthenticated, currentUser, navigate]);

  const fetchVendas = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vendas')
        .select(`
          *,
          mesas ( numero )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVendas(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredVendas = vendas.filter(v => {
    const matchStatus = statusFilter === 'Todos' || v.status === statusFilter;
    const searchLower = search.toLowerCase();
    const matchSearch = 
      v.numero_venda?.toString().includes(searchLower) ||
      v.mesas?.numero?.toLowerCase().includes(searchLower) ||
      v.responsavel_nome?.toLowerCase().includes(searchLower);
    
    return matchStatus && matchSearch;
  });

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl shadow-sm">
              <Wallet className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Caixa</h1>
              <p className="text-slate-500 font-medium mt-1 text-lg">Recebimento de Vendas</p>
            </div>
          </div>
          <div className="flex gap-3">
             <Button onClick={fetchVendas} variant="outline" className="h-12 w-12 p-0 rounded-xl border-2">
               <RefreshCw className="w-5 h-5 text-slate-500" />
             </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 mb-8">
           <div className="relative flex-1">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
             <Input 
               value={search} 
               onChange={(e) => setSearch(e.target.value)} 
               placeholder="Buscar por mesa, responsável ou nº..." 
               className="pl-12 h-14 bg-slate-50 border-transparent rounded-xl text-lg focus-visible:ring-emerald-500 focus-visible:bg-white transition-colors text-slate-900"
             />
           </div>
           <div className="w-full md:w-64">
             <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-14 bg-slate-50 border-transparent rounded-xl text-lg font-bold focus:ring-emerald-500 text-slate-900">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todos">Todos os Status</SelectItem>
                  <SelectItem value="Pendente">Pendentes</SelectItem>
                  <SelectItem value="Pago">Pagos</SelectItem>
                </SelectContent>
             </Select>
           </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-12 h-12 animate-spin text-emerald-500" /></div>
        ) : filteredVendas.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 border-dashed">
            <Wallet className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl font-bold text-slate-500">Nenhuma venda encontrada.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredVendas.map((v, i) => (
              <motion.div key={v.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card 
                  onClick={() => v.status === 'Pendente' && setSelectedVenda(v)}
                  className={`bg-white rounded-2xl border-2 transition-all shadow-sm ${v.status === 'Pendente' ? 'hover:shadow-md cursor-pointer border-emerald-100 hover:border-emerald-300 group' : 'border-slate-100 opacity-75'}`}
                >
                  <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    
                    <div className="flex items-center gap-5 w-full sm:w-auto">
                       <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center border-2 ${v.status === 'Pendente' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                         <span className="text-[10px] font-black uppercase mb-[-2px]">Mesa</span>
                         <span className="text-2xl font-black leading-none">{v.mesas?.numero || '--'}</span>
                       </div>
                       <div>
                         <div className="flex items-center gap-3 mb-1">
                           <h3 className="font-black text-xl text-slate-800">Venda #{v.numero_venda?.toString().padStart(4, '0')}</h3>
                           <span className={`px-2 py-0.5 text-xs font-bold rounded-md uppercase border ${v.status === 'Pendente' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-green-50 text-green-600 border-green-200'}`}>
                             {v.status}
                           </span>
                         </div>
                         <p className="text-sm font-medium text-slate-500 flex items-center gap-2">
                           <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700">{v.responsavel_nome || 'Sem Responsável'}</span>
                           <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(v.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                         </p>
                       </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:gap-8 border-t sm:border-t-0 pt-4 sm:pt-0 border-slate-100">
                       <div className="text-left sm:text-right">
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Valor Total</p>
                         <p className="text-2xl font-black text-slate-900">R$ {parseFloat(v.valor_total || 0).toFixed(2)}</p>
                       </div>
                       
                       {v.status === 'Pendente' && (
                         <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                           <ArrowRight className="w-6 h-6" />
                         </div>
                       )}
                    </div>

                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <RecebimentoModal 
        isOpen={!!selectedVenda}
        onClose={() => setSelectedVenda(null)}
        venda={selectedVenda}
        onSuccess={fetchVendas}
      />

    </div>
  );
};

export default CaixaModule;

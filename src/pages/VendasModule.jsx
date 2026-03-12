
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, ShoppingBag, Search, Clock, CalendarDays, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import VendaDetalhesModal from '@/components/VendaDetalhesModal';

const VendasModule = () => {
  const [vendas, setVendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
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
        .select(`*, mesas(numero)`)
        .order('created_at', { ascending: false });

      if (!error) setVendas(data || []);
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

  const totalFaturamento = vendas.filter(v => v.status === 'Pago').reduce((acc, v) => acc + parseFloat(v.valor_total || 0), 0);
  const totalPedidos = vendas.length;
  const ticketMedio = totalPedidos > 0 ? (totalFaturamento / vendas.filter(v => v.status === 'Pago').length || 0) : 0;

  const stats = [
    { title: 'Faturamento', value: `R$ ${totalFaturamento.toFixed(2)}`, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-100' },
    { title: 'Vendas Totais', value: totalPedidos.toString(), icon: ShoppingBag, color: 'text-blue-500', bg: 'bg-blue-100' },
    { title: 'Ticket Médio (Pagos)', value: `R$ ${ticketMedio.toFixed(2)}`, icon: CalendarDays, color: 'text-emerald-500', bg: 'bg-emerald-100' },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-amber-100 text-amber-600 rounded-2xl shadow-sm">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Vendas</h1>
              <p className="text-slate-500 font-medium mt-1 text-lg">Histórico completo e faturamento</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} shadow-sm`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-400 mb-1 uppercase tracking-wider">{stat.title}</p>
                    <h3 className="text-3xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 mb-6">
           <div className="relative flex-1">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
             <Input 
               value={search} 
               onChange={(e) => setSearch(e.target.value)} 
               placeholder="Buscar por mesa, responsável ou nº..." 
               className="pl-12 h-14 bg-slate-50 border-transparent rounded-xl text-lg text-slate-900"
             />
           </div>
           <div className="w-full md:w-64">
             <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-14 bg-slate-50 border-transparent rounded-xl text-lg font-bold text-slate-900">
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

        {/* Sales List */}
        <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            {loading ? (
               <div className="flex justify-center py-20"><Loader2 className="w-12 h-12 animate-spin text-amber-500" /></div>
            ) : filteredVendas.length === 0 ? (
               <div className="text-center py-16 text-slate-500 font-bold">Nenhuma venda encontrada.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredVendas.map((v, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    key={v.id} 
                    onClick={() => setSelectedVenda(v)}
                    className="p-6 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 transition-colors gap-4 cursor-pointer group"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-white text-slate-600 rounded-xl flex flex-col items-center justify-center border border-slate-200 shadow-sm relative overflow-hidden group-hover:scale-105 transition-all">
                        <span className="text-[10px] font-bold uppercase mt-1">Mesa</span>
                        <span className="font-black text-xl leading-none">{v.mesas?.numero || '--'}</span>
                      </div>
                      <div>
                        <p className="font-black text-slate-800 text-lg">Venda #{v.numero_venda?.toString().padStart(4, '0')}</p>
                        <p className="text-sm text-slate-500 font-medium">{v.responsavel_nome || 'Sem Responsável'}</p>
                      </div>
                    </div>
                    <div className="text-right flex sm:flex-col justify-between sm:justify-center items-center sm:items-end">
                      <p className="font-black text-2xl text-slate-900">
                        R$ {parseFloat(v.valor_total || 0).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide border ${v.status === 'Pago' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                          {v.status}
                        </span>
                        <p className="text-sm text-slate-400 font-medium flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" /> {new Date(v.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <VendaDetalhesModal 
        isOpen={!!selectedVenda}
        onClose={() => setSelectedVenda(null)}
        venda={selectedVenda}
      />
    </div>
  );
};

export default VendasModule;

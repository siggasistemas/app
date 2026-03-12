
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Pizza, CupSoda, UtensilsCrossed, PackageOpen, Clock } from 'lucide-react';

const getCategoryIcon = (cat) => {
  switch(cat) {
    case 'Pizza': return <Pizza className="w-5 h-5 text-orange-500" />;
    case 'Bebida': return <CupSoda className="w-5 h-5 text-blue-500" />;
    case 'Porção': return <UtensilsCrossed className="w-5 h-5 text-amber-500" />;
    default: return <PackageOpen className="w-5 h-5 text-slate-500" />;
  }
};

const getStatusColor = (status) => {
  switch(status) {
    case 'Pendente': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'Pronto': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Entregue': return 'bg-green-100 text-green-700 border-green-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const PedidosListModal = ({ isOpen, onClose, mesa }) => {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && mesa?.id) {
      fetchPedidos();
    }
  }, [isOpen, mesa]);

  const fetchPedidos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .eq('mesa_id', mesa.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPedidos(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-slate-50 rounded-[2rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="bg-white p-6 border-b border-slate-100">
          <DialogTitle className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <span className="bg-slate-900 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg">{mesa?.numero}</span>
            Pedidos da Mesa
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[400px] p-4">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : pedidos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
              <PackageOpen className="w-12 h-12 opacity-50" />
              <p className="font-medium text-lg">Nenhum pedido nesta mesa.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pedidos.map(p => (
                <div key={p.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-xl">
                        {getCategoryIcon(p.categoria)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{p.quantidade}x {p.tipo || p.categoria}</h4>
                        <div className="flex items-center gap-1 text-xs font-medium text-slate-400 mt-0.5">
                          <Clock className="w-3 h-3" /> {new Date(p.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className={`font-bold border px-2.5 py-1 ${getStatusColor(p.status)}`}>
                      {p.status}
                    </Badge>
                  </div>
                  
                  {p.detalhes && Object.keys(p.detalhes).length > 0 && (
                    <div className="mt-2 pl-12 text-sm font-medium text-slate-600 bg-slate-50/50 p-2 rounded-lg">
                      {p.detalhes.tamanho && <span>Tamanho: <strong className="text-slate-800">{p.detalhes.tamanho}</strong><br/></span>}
                      {p.detalhes.sabores && p.detalhes.sabores.length > 0 && (
                         <span>Sabores: <strong className="text-slate-800">{p.detalhes.sabores.join(' / ')}</strong></span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default PedidosListModal;


import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Receipt, Calendar, User, Clock } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const VendaDetalhesModal = ({ isOpen, onClose, venda }) => {
  const [pedidos, setPedidos] = useState([]);

  useEffect(() => {
    if (isOpen && venda?.id) {
      fetchPedidos();
    }
  }, [isOpen, venda]);

  const fetchPedidos = async () => {
    try {
      const { data, error } = await supabase.from('pedidos').select('*').eq('venda_id', venda.id);
      if (!error) setPedidos(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  if (!venda) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-[2rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="bg-slate-50 p-6 border-b border-slate-100">
          <div className="flex justify-between items-start mb-2">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl shadow-sm">
              <Receipt className="w-6 h-6" />
            </div>
            <span className={`px-3 py-1 text-xs font-bold rounded-md uppercase ${venda.status === 'Pago' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {venda.status}
            </span>
          </div>
          <DialogTitle className="text-2xl font-black text-slate-800 tracking-tight">
            Venda #{venda.numero_venda?.toString().padStart(4, '0')}
          </DialogTitle>
          <div className="flex items-center gap-4 mt-3 text-sm font-medium text-slate-500">
             <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4"/> {new Date(venda.created_at).toLocaleDateString()}</span>
             <span className="flex items-center gap-1.5"><Clock className="w-4 h-4"/> {new Date(venda.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
          </div>
        </DialogHeader>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase">Mesa</span>
              <p className="text-lg font-black text-slate-800">{venda.mesas?.numero || 'N/A'}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase">Responsável</span>
              <p className="text-lg font-black text-slate-800 truncate">{venda.responsavel_nome || 'N/A'}</p>
            </div>
          </div>

          <h4 className="text-sm font-bold text-slate-400 uppercase mb-3">Itens Consumidos</h4>
          <ScrollArea className="h-[120px] mb-6 border border-slate-100 rounded-xl p-2 bg-slate-50/50">
            {pedidos.map(p => (
              <div key={p.id} className="flex justify-between items-center py-2 px-2 border-b border-slate-100 last:border-0">
                <span className="font-bold text-slate-700">{p.quantidade}x {p.tipo || p.categoria}</span>
              </div>
            ))}
            {pedidos.length === 0 && <p className="text-sm text-slate-400 p-2 text-center">Nenhum item vinculado.</p>}
          </ScrollArea>

          <div className="space-y-2 text-sm font-medium text-slate-600 border-t border-slate-100 pt-4">
             <div className="flex justify-between"><span>Subtotal Estimado:</span> <span>R$ {(venda.valor_total + venda.desconto - venda.acrescimo).toFixed(2)}</span></div>
             <div className="flex justify-between text-emerald-600"><span>Desconto:</span> <span>- R$ {parseFloat(venda.desconto || 0).toFixed(2)}</span></div>
             <div className="flex justify-between text-red-500"><span>Acréscimo:</span> <span>+ R$ {parseFloat(venda.acrescimo || 0).toFixed(2)}</span></div>
             <div className="flex justify-between text-xl font-black text-slate-900 pt-2 border-t border-slate-200 mt-2">
               <span>Total:</span> <span>R$ {parseFloat(venda.valor_total || 0).toFixed(2)}</span>
             </div>
             
             {venda.status === 'Pago' && (
               <div className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-100 space-y-1">
                 <div className="flex justify-between text-emerald-800 text-xs font-bold uppercase mb-1">Pagamento Realizado</div>
                 <div className="flex justify-between text-emerald-700"><span>Forma:</span> <span className="font-bold">{venda.forma_pagamento}</span></div>
                 <div className="flex justify-between text-emerald-700"><span>Recebido:</span> <span className="font-bold">R$ {parseFloat(venda.valor_recebido || 0).toFixed(2)}</span></div>
                 <div className="flex justify-between text-emerald-700"><span>Troco:</span> <span className="font-bold">R$ {parseFloat(venda.troco || 0).toFixed(2)}</span></div>
               </div>
             )}
          </div>
        </div>

        <DialogFooter className="bg-slate-50 p-6 border-t border-slate-100">
          <Button onClick={onClose} className="w-full h-12 text-base font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl">
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default VendaDetalhesModal;

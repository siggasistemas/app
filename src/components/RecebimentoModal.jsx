
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Wallet, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/hooks/use-toast';

const RecebimentoModal = ({ isOpen, onClose, venda, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [pedidos, setPedidos] = useState([]);
  
  const [desconto, setDesconto] = useState(0);
  const [acrescimo, setAcrescimo] = useState(0);
  const [valorRecebido, setValorRecebido] = useState(0);
  const [formaPagamento, setFormaPagamento] = useState('Dinheiro');
  
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && venda?.id) {
      setDesconto(0);
      setAcrescimo(0);
      setValorRecebido(0);
      setFormaPagamento('Dinheiro');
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

  const subtotal = venda?.valor_total || 0;
  const total = Math.max(0, parseFloat(subtotal) + parseFloat(acrescimo || 0) - parseFloat(desconto || 0));
  const troco = Math.max(0, parseFloat(valorRecebido || 0) - total);

  const handleConfirmar = async () => {
    if (valorRecebido < total && formaPagamento === 'Dinheiro') {
      toast({ variant: "destructive", title: "Atenção", description: "Valor recebido menor que o total." });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('vendas').update({
        status: 'Pago',
        desconto,
        acrescimo,
        valor_recebido: valorRecebido,
        troco,
        valor_total: total,
        forma_pagamento: formaPagamento,
        updated_at: new Date().toISOString()
      }).eq('id', venda.id);

      if (error) throw error;
      
      toast({ title: "Sucesso", description: "Pagamento confirmado com sucesso." });
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao processar pagamento." });
    } finally {
      setLoading(false);
    }
  };

  if (!venda) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-slate-50 rounded-[2rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="bg-white p-6 border-b border-slate-100 flex flex-col items-center">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
            <Wallet className="w-7 h-7" />
          </div>
          <DialogTitle className="text-2xl font-black text-slate-800">
            Recebimento
          </DialogTitle>
          <p className="text-slate-500 font-medium mt-1">Venda #{venda.numero_venda?.toString().padStart(4, '0')} • Mesa {venda.mesas?.numero}</p>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <ScrollArea className="h-[120px] bg-white rounded-xl border border-slate-100 p-3 shadow-sm">
            {pedidos.map(p => (
              <div key={p.id} className="flex justify-between items-center py-1.5 border-b border-slate-50 last:border-0">
                <span className="text-sm font-medium text-slate-700">{p.quantidade}x {p.tipo || p.categoria}</span>
                <span className="text-sm font-bold text-slate-400">Item</span>
              </div>
            ))}
          </ScrollArea>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-400">Desconto (R$)</Label>
              <Input type="number" min="0" value={desconto} onChange={e => setDesconto(e.target.value)} className="h-12 font-bold text-lg text-slate-900 border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-400">Acréscimo (R$)</Label>
              <Input type="number" min="0" value={acrescimo} onChange={e => setAcrescimo(e.target.value)} className="h-12 font-bold text-lg text-slate-900 border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-400">Forma de Pgto</Label>
              <Select value={formaPagamento} onValueChange={setFormaPagamento}>
                <SelectTrigger className="h-12 font-bold text-slate-900 border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="Cartão de Crédito">Cartão Crédito</SelectItem>
                  <SelectItem value="Cartão de Débito">Cartão Débito</SelectItem>
                  <SelectItem value="PIX">PIX</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-400">Valor Recebido (R$)</Label>
              <Input type="number" min="0" value={valorRecebido} onChange={e => setValorRecebido(e.target.value)} className="h-12 font-bold text-lg text-emerald-600 border-emerald-200 bg-emerald-50 focus-visible:ring-emerald-500" />
            </div>
          </div>

          <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-inner flex flex-col gap-2">
             <div className="flex justify-between text-slate-300 text-sm">
               <span>Subtotal:</span> <span>R$ {parseFloat(subtotal).toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-2xl font-black mt-2 pt-2 border-t border-slate-700/50">
               <span>Total:</span> <span>R$ {total.toFixed(2)}</span>
             </div>
             {formaPagamento === 'Dinheiro' && troco > 0 && (
               <div className="flex justify-between text-emerald-400 font-bold mt-1 text-sm">
                 <span>Troco:</span> <span>R$ {troco.toFixed(2)}</span>
               </div>
             )}
          </div>
        </div>

        <DialogFooter className="bg-white p-6 border-t border-slate-100 flex-row gap-3">
          <Button onClick={onClose} variant="outline" className="flex-1 h-14 text-base font-bold rounded-xl border-2 border-slate-200 text-slate-600">
            Cancelar
          </Button>
          <Button onClick={handleConfirmar} disabled={loading} className="flex-1 h-14 text-base font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-lg">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirmar Pgto'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RecebimentoModal;

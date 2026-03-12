
import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Utensils, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import TableCard from '@/components/TableCard';
import ResponsavelModal from '@/components/ResponsavelModal';
import PedidoModal from '@/components/PedidoModal';
import PedidosListModal from '@/components/PedidosListModal';
import ConfirmacaoLiberacaoMesaModal from '@/components/ConfirmacaoLiberacaoMesaModal';
import MensagemPedidoEnviadoCaixaModal from '@/components/MensagemPedidoEnviadoCaixaModal';

const MesasModule = () => {
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [responsavelMesaId, setResponsavelMesaId] = useState(null);
  const [pedirMesaId, setPedirMesaId] = useState(null);
  const [verPedidosMesa, setVerPedidosMesa] = useState(null);
  
  // Flow new Modals
  const [liberarMesa, setLiberarMesa] = useState(null);
  const [showEnviadoCaixa, setShowEnviadoCaixa] = useState(false);

  const { toast } = useToast();
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    fetchMesas();
  }, [isAuthenticated, currentUser, navigate]);

  const fetchMesas = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('mesas')
        .select('*')
        .order('numero', { ascending: true });

      if (error) throw error;
      setMesas(data || []);
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar mesas." });
    } finally {
      setLoading(false);
    }
  };

  const handleOcuparClick = (mesa) => {
    setResponsavelMesaId(mesa.id);
  };

  const handleResponsavelConfirm = async (_, responsavelNome) => {
    const mesaId = responsavelMesaId;
    setResponsavelMesaId(null);
    
    try {
      const { error } = await supabase.from('mesas').update({
        status: 'OCUPADA',
        responsavel_nome: responsavelNome,
        updated_at: new Date().toISOString()
      }).eq('id', mesaId);

      if (error) throw error;

      toast({ title: "Sucesso", description: "Mesa ocupada com sucesso." });
      fetchMesas();
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao ocupar mesa." });
    }
  };

  const handleLiberarClick = (mesa) => {
    setLiberarMesa(mesa);
  };

  const confirmarLiberacao = async () => {
    if (!liberarMesa) return;
    const mesa = liberarMesa;
    setLiberarMesa(null);

    try {
      // 1. Fetch unbilled orders for this table
      const { data: pedidos, error: pedidosErr } = await supabase
        .from('pedidos')
        .select('*')
        .eq('mesa_id', mesa.id)
        .is('venda_id', null);
      
      if (pedidosErr) throw pedidosErr;

      // Calculate mock price for demonstration
      let total = 0;
      pedidos?.forEach(p => {
        let preco = 20; // default
        if(p.categoria === 'Pizza') preco = 45;
        if(p.categoria === 'Bebida') preco = 8;
        if(p.categoria === 'Porção') preco = 35;
        total += preco * (p.quantidade || 1);
      });

      // 2. Create Venda
      const { data: newVenda, error: vendaErr } = await supabase.from('vendas').insert({
        user_id: currentUser.id,
        mesa_id: mesa.id,
        responsavel_nome: mesa.responsavel_nome,
        status: 'Pendente',
        valor_total: total
      }).select().single();

      if (vendaErr) throw vendaErr;

      // 3. Link Pedidos to Venda
      if (pedidos && pedidos.length > 0) {
        const { error: linkErr } = await supabase
          .from('pedidos')
          .update({ venda_id: newVenda.id })
          .eq('mesa_id', mesa.id)
          .is('venda_id', null);
        if (linkErr) throw linkErr;
      }

      // 4. Free the Table
      const { error: mesaErr } = await supabase.from('mesas').update({
        status: 'LIVRE',
        num_pessoas: null,
        responsavel_id: null,
        responsavel_nome: null,
        updated_at: new Date().toISOString()
      }).eq('id', mesa.id);

      if (mesaErr) throw mesaErr;

      fetchMesas();
      setShowEnviadoCaixa(true);
      
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao liberar mesa." });
    }
  };

  const stats = {
    livres: mesas.filter(m => m.status === 'LIVRE').length,
    ocupadas: mesas.filter(m => m.status !== 'LIVRE').length
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-teal-100 text-teal-600 rounded-2xl shadow-sm">
              <Utensils className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Mesas</h1>
              <p className="text-slate-500 font-medium mt-1 text-lg">Visão em tempo real do salão</p>
            </div>
          </div>
          <div className="flex gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
             <div className="px-4 py-2 flex items-center gap-2 text-sm font-bold text-slate-700 bg-emerald-50 rounded-xl">
               <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" /> Livres ({stats.livres})
             </div>
             <div className="px-4 py-2 flex items-center gap-2 text-sm font-bold text-slate-700 bg-red-50 rounded-xl">
               <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm" /> Ocupadas ({stats.ocupadas})
             </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
             <Loader2 className="w-12 h-12 animate-spin text-teal-500" />
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {mesas.map((mesa) => (
              <motion.div key={mesa.id} variants={itemVariants}>
                <TableCard 
                  mesa={mesa} 
                  onOcupar={handleOcuparClick}
                  onLiberar={handleLiberarClick}
                  onPedir={() => setPedirMesaId(mesa.id)}
                  onVerPedidos={() => setVerPedidosMesa(mesa)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <ResponsavelModal 
        isOpen={!!responsavelMesaId} 
        onClose={() => setResponsavelMesaId(null)} 
        onConfirm={handleResponsavelConfirm}
        mesaId={responsavelMesaId}
      />

      <ConfirmacaoLiberacaoMesaModal
        isOpen={!!liberarMesa}
        onClose={() => setLiberarMesa(null)}
        onConfirm={confirmarLiberacao}
      />

      <MensagemPedidoEnviadoCaixaModal
        isOpen={showEnviadoCaixa}
        onClose={() => setShowEnviadoCaixa(false)}
      />

      {pedirMesaId && (
        <PedidoModal 
          isOpen={!!pedirMesaId} 
          onClose={() => setPedirMesaId(null)} 
          mesaId={pedirMesaId}
          onSuccess={() => fetchMesas()}
        />
      )}

      {verPedidosMesa && (
        <PedidosListModal 
          isOpen={!!verPedidosMesa} 
          onClose={() => setVerPedidosMesa(null)} 
          mesa={verPedidosMesa} 
        />
      )}
    </div>
  );
};

export default MesasModule;

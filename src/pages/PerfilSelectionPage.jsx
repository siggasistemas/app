
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, UserCircle2, LogOut } from 'lucide-react';
import PINValidationModal from '@/components/PINValidationModal';

const PerfilSelectionPage = () => {
  const { currentUser, isSuperadmin, logout } = useAuth();
  const [perfis, setPerfis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPerfilModal, setSelectedPerfilModal] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSuperadmin) {
      navigate('/');
      return;
    }

    const fetchPerfis = async () => {
      if (!currentUser?.id) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('perfis')
          .select('*')
          .eq('user_id', currentUser.id)
          .eq('ativo', true);

        if (!error) setPerfis(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPerfis();
  }, [currentUser, isSuperadmin, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 container max-w-4xl mx-auto py-20 px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primary mb-2">Selecione seu Perfil</h1>
          <p className="text-muted-foreground text-lg">Escolha seu perfil para continuar</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {perfis.map(p => (
            <Card 
              key={p.id} 
              className="cursor-pointer hover:shadow-xl hover:scale-105 transition-all rounded-xl border-t-4 border-t-primary" 
              onClick={() => setSelectedPerfilModal(p)}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <UserCircle2 className="w-16 h-16 text-primary mb-4 opacity-80" />
                <h3 className="font-bold text-xl mb-1">{p.nome}</h3>
                <p className="text-sm text-muted-foreground font-medium">{p.cargo}</p>
                <span className="text-xs px-2 py-1 bg-slate-100 rounded-full mt-2 capitalize">{p.nivel}</span>
              </CardContent>
            </Card>
          ))}
          
          {perfis.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <UserCircle2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 text-lg font-medium mb-2">Nenhum perfil encontrado. Contate o administrador.</p>
            </div>
          )}
        </div>

        <div className="mt-16 flex justify-center">
          <Button variant="ghost" onClick={logout} className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" /> Sair do Sistema
          </Button>
        </div>
        
        {selectedPerfilModal && (
          <PINValidationModal 
            isOpen={!!selectedPerfilModal} 
            onClose={() => setSelectedPerfilModal(null)} 
            perfil={selectedPerfilModal} 
          />
        )}
      </div>
    </div>
  );
};

export default PerfilSelectionPage;

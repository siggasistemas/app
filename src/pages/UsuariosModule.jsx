
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ShieldAlert, Loader2, Edit, UserCog, Users, UserPlus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import PermissionsModal from '@/components/PermissionsModal';
import EditDisplayNameModal from '@/components/EditDisplayNameModal';
import { motion } from 'framer-motion';

const UsuariosModule = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedUserForPerms, setSelectedUserForPerms] = useState(null);
  const [isPermsModalOpen, setIsPermsModalOpen] = useState(false);
  
  const [selectedUserForName, setSelectedUserForName] = useState(null);
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);
  
  const { toast } = useToast();
  const { currentUser, isSuperadmin, isAuthenticated, temPermissao } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
      return;
    }
    if (!isSuperadmin && !temPermissao?.('usuarios_access')) {
      navigate('/');
      return;
    }
    fetchUsers();
  }, [isAuthenticated, currentUser, isSuperadmin, temPermissao, navigate]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('user_permissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      const formattedUsers = data.map(u => ({
        id: u.id,
        user_id: u.user_id,
        email: u.email || 'Email desconhecido',
        display_name: u.display_name || 'N/A', 
        is_blocked: u.is_blocked || false
      }));

      setUsers(formattedUsers);
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar usuários." });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (user) => {
    try {
      const newStatus = !user.is_blocked;
      const { error } = await supabase
        .from('user_permissions')
        .update({ is_blocked: newStatus })
        .eq('user_id', user.user_id);

      if (error) throw error;
      setUsers(users.map(u => u.user_id === user.user_id ? { ...u, is_blocked: newStatus } : u));
      toast({ title: "Sucesso", description: `Status atualizado.` });
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao alterar status." });
    }
  };

  const handleAction = () => {
    toast({ description: "🚧 Funcionalidade em desenvolvimento! 🚀" });
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.display_name && u.display_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-pink-100 text-pink-600 rounded-xl shadow-sm">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Usuários</h1>
              <p className="text-gray-500 font-medium">Controle de acesso master do sistema</p>
            </div>
          </div>
          <div className="flex w-full md:w-auto gap-3 flex-col sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input 
                placeholder="Buscar usuários..." 
                className="pl-10 h-12 bg-white border-gray-200 rounded-xl shadow-sm focus:border-pink-500 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button onClick={handleAction} className="bg-pink-600 hover:bg-pink-700 text-white h-12 px-6 rounded-xl shadow-sm hover:shadow-md font-bold transition-all">
              <UserPlus className="w-5 h-5 mr-2" />
              Novo Usuário
            </Button>
          </div>
        </div>

        {/* Users List Container */}
        <Card className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-100 px-6 py-5 flex items-center justify-between">
            <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-pink-500" />
              Usuários Cadastrados
            </h3>
            {loading && <Loader2 className="w-5 h-5 animate-spin text-pink-500" />}
          </div>
          
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {filteredUsers.map((user, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  key={user.user_id} 
                  className={`p-5 flex flex-col md:flex-row md:items-center justify-between hover:bg-pink-50/40 transition-colors gap-4 ${user.is_blocked ? 'bg-red-50/50' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-2 shadow-sm ${user.is_blocked ? 'bg-white text-red-500 border-red-200' : 'bg-white text-pink-600 border-pink-200'}`}>
                      {user.display_name && user.display_name !== 'N/A' ? user.display_name.charAt(0).toUpperCase() : <UserCog className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className={`font-bold text-lg ${user.is_blocked ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                          {user.display_name}
                        </p>
                        {user.is_blocked && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-100 text-red-700 border border-red-200">Bloqueado</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 font-medium">{user.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 md:justify-end">
                    <Button 
                      variant="outline" size="sm"
                      onClick={() => { setSelectedUserForName(user); setIsNameModalOpen(true); }}
                      className="h-10 rounded-xl border-gray-200 text-gray-600 hover:text-pink-600 hover:border-pink-200 hover:bg-pink-50"
                      title="Editar Nome"
                    >
                      <UserCog className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" size="sm"
                      onClick={() => { setSelectedUserForPerms(user); setIsPermsModalOpen(true); }}
                      className="h-10 rounded-xl border-gray-200 text-pink-600 hover:bg-pink-50 hover:border-pink-200 font-bold"
                    >
                      <Edit className="w-4 h-4 mr-2" /> Permissões
                    </Button>
                    
                    <div className={`flex items-center gap-2 ml-2 pl-3 py-1.5 rounded-xl border shadow-sm ${user.is_blocked ? 'bg-red-50 border-red-100' : 'bg-white border-gray-200'}`}>
                      <Switch 
                        checked={user.is_blocked}
                        onCheckedChange={() => handleToggleBlock(user)}
                        className="data-[state=checked]:bg-red-500"
                      />
                      <span className="text-xs font-bold text-gray-500 uppercase w-14 text-center">
                        {user.is_blocked ? 'Inativo' : 'Ativo'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {!loading && filteredUsers.length === 0 && (
                 <div className="py-16 text-center text-gray-500">
                    <ShieldAlert className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">Nenhum usuário encontrado.</p>
                 </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <PermissionsModal isOpen={isPermsModalOpen} onClose={() => setIsPermsModalOpen(false)} user={selectedUserForPerms} onSaveSuccess={fetchUsers} />
      <EditDisplayNameModal isOpen={isNameModalOpen} onClose={() => setIsNameModalOpen(false)} user={selectedUserForName} onSaveSuccess={fetchUsers} />
    </div>
  );
};

export default UsuariosModule;

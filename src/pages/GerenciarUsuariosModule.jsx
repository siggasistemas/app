
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/supabase';
import { createClient } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Users, Search, Edit, Trash2, Shield, UserX, Loader2, AlertTriangle, Plus } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';

const GerenciarUsuariosModule = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    user_id: '',
    email: '',
    password: '',
    full_name: '',
    role: 'user',
    is_active: true,
    modules_access: {
      estoque: false,
      mesas: false,
      vendas: false
    }
  });

  const resetForm = () => {
    setFormData({
      user_id: '',
      email: '',
      password: '',
      full_name: '',
      role: 'user',
      is_active: true,
      modules_access: { estoque: false, mesas: false, vendas: false }
    });
    setIsEditing(false);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      console.log('Fetching users from public.users...');
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      console.log('Users fetched successfully:', data);
      setUsers(data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      toast({ title: 'Erro', description: 'Falha ao carregar usuários.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleModuleChange = (module, checked) => {
    setFormData(prev => ({
      ...prev,
      modules_access: {
        ...prev.modules_access,
        [module]: checked === true
      }
    }));
  };

  const handleOpenEdit = (user) => {
    let parsedModules = { estoque: false, mesas: false, vendas: false };
    
    if (user.modules_access) {
      if (typeof user.modules_access === 'string') {
        try {
          parsedModules = { ...parsedModules, ...JSON.parse(user.modules_access) };
        } catch (e) {}
      } else if (typeof user.modules_access === 'object') {
        parsedModules = { ...parsedModules, ...user.modules_access };
      }
    }

    setFormData({
      user_id: user.user_id,
      email: user.email,
      password: '', // Password is not editable here
      full_name: user.full_name || '',
      role: user.role || 'user',
      is_active: user.is_active,
      modules_access: parsedModules
    });
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const modulesToSave = {
        estoque: !!formData.modules_access.estoque,
        mesas: !!formData.modules_access.mesas,
        vendas: !!formData.modules_access.vendas
      };

      if (isEditing) {
        if (!formData.user_id) throw new Error("ID de usuário inválido.");

        const updateData = {
          full_name: formData.full_name,
          role: formData.role,
          is_active: formData.is_active,
          modules_access: modulesToSave,
          updated_at: new Date().toISOString()
        };

        console.log(`Updating user ${formData.user_id} with data:`, updateData);

        const { data, error } = await supabase
          .from('users')
          .update(updateData)
          .eq('user_id', formData.user_id)
          .select();

        if (error) {
          console.error("Supabase update error:", error);
          throw new Error(error.message || 'Falha ao atualizar o usuário.');
        }

        if (!data || data.length === 0) {
          throw new Error('Usuário não encontrado em public.users.');
        }
        
        console.log("Update success response:", data);
        toast({ title: 'Sucesso', description: 'Permissões atualizadas com sucesso.' });
      } else {
        // Creating a new user
        if (!formData.password || formData.password.length < 6) {
          throw new Error('Senha deve ter no mínimo 6 caracteres.');
        }

        // Use a secondary client to not log out the current authenticated admin user
        const tempClient = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
        
        console.log('Creating auth user with email:', formData.email);
        
        const { data: authData, error: authError } = await tempClient.auth.signUp({
          email: formData.email,
          password: formData.password,
        });

        if (authError) {
          console.error("Auth signUp error:", authError);
          throw new Error(`Erro ao criar conta: ${authError.message}`);
        }

        const newUserId = authData?.user?.id;
        if (!newUserId) {
          throw new Error('Não foi possível obter o ID do novo usuário após a criação.');
        }

        console.log('Auth user created successfully with ID:', newUserId);

        const insertData = {
          user_id: newUserId,
          email: formData.email,
          full_name: formData.full_name,
          role: formData.role,
          is_active: formData.is_active,
          modules_access: modulesToSave
        };

        console.log('Inserting into public.users:', insertData);

        const { data: dbData, error: dbError } = await supabase
          .from('users')
          .insert(insertData)
          .select();

        if (dbError) {
          console.error("Public users insert error:", dbError);
          // Ideally we would delete the auth user here if we had service_role
          throw new Error(`Usuário criado na autenticação, mas falhou ao salvar perfil: ${dbError.message}`);
        }

        console.log("Public user insert success:", dbData);
        toast({ title: 'Sucesso', description: 'Novo usuário criado e sincronizado com sucesso.' });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchUsers();
    } catch (err) {
      console.error("Operation error:", err);
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Remover usuário de public.users? Ele ainda existirá em auth.users do Supabase.')) {
      try {
        console.log('Deleting user from public.users with ID:', id);
        const { error } = await supabase.from('users').delete().eq('user_id', id);
        if (error) throw new Error(error.message);
        toast({ title: 'Sucesso', description: 'Usuário removido das configurações com sucesso.' });
        fetchUsers();
      } catch (err) {
        console.error("Delete error:", err);
        toast({ title: 'Erro', description: err.message, variant: 'destructive' });
      }
    }
  };

  const filteredUsers = users.filter(u => 
    (u.email && u.email.toLowerCase().includes(searchQuery.toLowerCase())) || 
    (u.full_name && u.full_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Usuários - Sigga Sistemas</title>
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Gerenciar Usuários</h1>
          <p className="text-muted-foreground">Sincronização entre Auth e Public Profiles</p>
        </div>

        <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-foreground bg-background"
            />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            if(!open) resetForm();
            setIsDialogOpen(open);
          }}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg">
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{isEditing ? 'Editar Permissões' : 'Criar Novo Usuário'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>E-mail</Label>
                  <Input 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    disabled={isEditing} 
                    className={isEditing ? "bg-muted text-muted-foreground" : "text-foreground"} 
                    required
                  />
                </div>

                {!isEditing && (
                  <div className="space-y-2">
                    <Label>Senha Inicial</Label>
                    <Input 
                      type="password"
                      value={formData.password} 
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="text-foreground" 
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Nome Completo</Label>
                  <Input
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                    className="text-foreground bg-background"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Perfil de Acesso</Label>
                    <Select value={formData.role} onValueChange={(val) => setFormData({...formData, role: val})}>
                      <SelectTrigger className="bg-background text-foreground"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">Usuário</SelectItem>
                        <SelectItem value="admin">Administrador</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={formData.is_active ? 'active' : 'inactive'} onValueChange={(val) => setFormData({...formData, is_active: val === 'active'})}>
                      <SelectTrigger className="bg-background text-foreground"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Ativo</SelectItem>
                        <SelectItem value="inactive">Inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <Label className="font-semibold text-foreground">Acesso aos Módulos</Label>
                  <div className="flex flex-col gap-3 mt-2">
                    {['estoque', 'mesas', 'vendas'].map(mod => (
                      <div key={mod} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`mod-${mod}`} 
                          checked={!!formData.modules_access[mod]}
                          onCheckedChange={(checked) => handleModuleChange(mod, checked)}
                        />
                        <Label htmlFor={`mod-${mod}`} className="cursor-pointer capitalize font-normal text-foreground">
                          {mod}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <DialogFooter className="pt-4">
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processando...</>
                    ) : (
                      isEditing ? 'Salvar Alterações' : 'Criar Usuário'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="shadow-premium">
          <CardContent className="pt-6">
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-foreground">Status</TableHead>
                      <TableHead className="text-foreground">Usuário</TableHead>
                      <TableHead className="text-foreground">Perfil</TableHead>
                      <TableHead className="text-foreground">Módulos Permitidos</TableHead>
                      <TableHead className="text-right text-foreground">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          <UserX className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          Nenhum usuário encontrado em public.users.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((u) => {
                        let mods = u.modules_access || {};
                        if (typeof mods === 'string') try { mods = JSON.parse(mods); } catch(e) { mods = {}; }
                        
                        return (
                          <TableRow key={u.user_id} className="group hover:bg-muted/30 transition-colors">
                            <TableCell>
                              <StatusBadge status={u.is_active ? 'available' : 'out'} label={u.is_active ? 'Ativo' : 'Inativo'} />
                            </TableCell>
                            <TableCell>
                              <div className="font-semibold text-foreground">{u.full_name || 'Sem Nome'}</div>
                              <div className="text-sm text-muted-foreground">{u.email}</div>
                              <div className="text-xs text-muted-foreground opacity-50 font-mono mt-1" title="user_id">{u.user_id?.split('-')[0]}...</div>
                            </TableCell>
                            <TableCell>
                              {u.role === 'admin' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                                  <Shield className="w-3 h-3" /> Admin
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                                  <Users className="w-3 h-3" /> Usuário
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1 flex-wrap">
                                {mods.estoque && <span className="px-2 py-1 bg-muted rounded text-xs font-medium text-foreground">Estoque</span>}
                                {mods.mesas && <span className="px-2 py-1 bg-muted rounded text-xs font-medium text-foreground">Mesas</span>}
                                {mods.vendas && <span className="px-2 py-1 bg-muted rounded text-xs font-medium text-foreground">Vendas</span>}
                                {!mods.estoque && !mods.mesas && !mods.vendas && <span className="text-xs italic text-red-500"><AlertTriangle className="w-3 h-3 inline mr-1"/>Sem Acesso</span>}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleOpenEdit(u)} title="Editar"><Edit className="w-4 h-4" /></Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(u.user_id)} title="Excluir"><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GerenciarUsuariosModule;

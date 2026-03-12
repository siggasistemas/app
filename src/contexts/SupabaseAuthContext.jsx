
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/hooks/use-toast';
import { getClientIP } from '@/lib/ipCapture';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permissoes, setPermissoes] = useState([]);
  
  const [selectedPerfil, setSelectedPerfilState] = useState(() => {
    return null;
  });

  const setSelectedPerfil = useCallback((perfil) => {
    setSelectedPerfilState(perfil);
  }, []);

  const handleSession = useCallback(async (sessionObj) => {
    setSession(sessionObj);
    setUser(sessionObj?.user ?? null);
    if (!sessionObj) {
      setSelectedPerfil(null);
      setPermissoes([]);
    }
    setLoading(false);
  }, [setSelectedPerfil]);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (mounted) handleSession(session);
      } catch (error) {
        console.error('Error getting session:', error);
        if (mounted) setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, sessionObj) => {
        if (mounted) handleSession(sessionObj);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [handleSession]);

  useEffect(() => {
    let mounted = true;
    
    const loadPermissions = async () => {
      if (selectedPerfil?.id) {
        try {
          const { data, error } = await supabase.rpc('obter_permissoes_perfil', { 
            p_perfil_id: selectedPerfil.id 
          });
          if (mounted && !error && data?.success) {
            setPermissoes(data.permissoes || []);
          } else if (mounted) {
            setPermissoes([]);
          }
        } catch (err) {
          console.error("Failed to load permissions", err);
          if (mounted) setPermissoes([]);
        }
      } else {
        if (mounted) setPermissoes([]);
      }
    };

    loadPermissions();

    return () => {
      mounted = false;
    };
  }, [selectedPerfil]);

  const logAuditEvent = async (userId, action, module) => {
      try {
          const ip = await getClientIP();
          await supabase.from('audit_logs').insert({
              user_id: userId,
              action,
              module,
              ip_address: ip
          });
      } catch (e) {
          console.error("Audit log failed", e);
      }
  };

  const signUp = useCallback(async (email, password, options) => {
    const { data, error } = await supabase.auth.signUp({ email, password, options });
    if (error) toast({ variant: "destructive", title: "Erro no cadastro", description: error.message });
    return { data, error };
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    if (data?.user) {
      const { data: permData } = await supabase
        .from('user_permissions')
        .select('is_blocked')
        .eq('user_id', data.user.id)
        .single();

      if (permData?.is_blocked) {
        await supabase.auth.signOut();
        throw new Error("Conta Bloqueada! Contate o Administrador.");
      }

      await logAuditEvent(data.user.id, 'LOGIN', 'Auth');
    }
    return { data, error };
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (user?.id) {
         await logAuditEvent(user.id, 'LOGOUT', 'Auth');
      }
      await supabase.auth.signOut({ scope: 'local' });
    } catch (error) {
      console.warn('Ignored logout error:', error.message);
    } finally {
      setUser(null);
      setSession(null);
      setSelectedPerfil(null);
      setPermissoes([]);
      
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {
        console.warn("Storage clear prevented:", e);
      }
      
      window.location.replace('/login');
    }
  }, [user, setSelectedPerfil]);

  const isSuperadmin = user?.email === 'siggasistemas@gmail.com';

  const temPermissao = useCallback((chave) => {
    if (isSuperadmin) return true;
    return permissoes.includes(chave);
  }, [isSuperadmin, permissoes]);

  const getCurrentUserId = useCallback(() => {
    if (!user || !user.id) {
      return null;
    }
    return user.id;
  }, [user]);

  const isOwner = useCallback((resourceUserId) => {
    if (!user || !user.id) return false;
    if (!resourceUserId) return false;
    if (isSuperadmin) return true;
    return user.id === resourceUserId;
  }, [user, isSuperadmin]);

  const validateAccess = useCallback((resourceUserId, errorMessage = 'Unauthorized access attempt') => {
    if (!user) throw new Error('You must be logged in to access this resource');
    if (isSuperadmin) return true;
    if (!isOwner(resourceUserId)) throw new Error('You don\'t have permission to access this resource');
    return true;
  }, [user, isSuperadmin, isOwner]);

  const value = useMemo(() => ({
    user,
    currentUser: user ? { id: user.id, email: user.email, ...user } : null,
    session,
    loading,
    isAuthenticated: !!user,
    selectedPerfil,
    setSelectedPerfil,
    isSuperadmin,
    permissoes,
    temPermissao,
    signUp,
    signIn,
    login: signIn,
    signOut,
    logout: signOut,
    getCurrentUserId,
    isOwner,
    validateAccess,
  }), [
    user, session, loading, selectedPerfil, isSuperadmin, permissoes,
    temPermissao, signUp, signIn, signOut, setSelectedPerfil,
    getCurrentUserId, isOwner, validateAccess
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};


import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading: authLoading, currentUser, selectedPerfil, isSuperadmin, temPermissao } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [hasPermission, setHasPermission] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    const checkPermissions = async () => {
      if (!isAuthenticated || !currentUser) {
        if (mounted) {
          setHasPermission(false);
          setChecking(false);
        }
        return;
      }

      if (isSuperadmin) {
        if (mounted) {
          setHasPermission(true);
          setChecking(false);
        }
        return;
      }

      const path = location.pathname;

      if (!selectedPerfil) {
        if (mounted) {
          setHasPermission(false);
          setChecking(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from('user_permissions')
          .select('*')
          .eq('user_id', currentUser.id)
          .single();

        if (error) throw error;

        const perms = data || {};

        if (!mounted) return;

        let allowed = false;
        
        if (path.startsWith('/estoque')) allowed = perms.estoque_access || temPermissao?.('estoque_access');
        else if (path.startsWith('/mesas')) allowed = perms.mesas_access || temPermissao?.('mesas_access');
        else if (path.startsWith('/vendas')) allowed = perms.vendas_access || temPermissao?.('vendas_access');
        else if (path.startsWith('/usuarios')) allowed = isSuperadmin || temPermissao?.('usuarios_access');
        else if (path.startsWith('/perfis')) allowed = perms.perfis_access || temPermissao?.('perfis_access') || isSuperadmin;
        else if (path.startsWith('/auditoria')) allowed = temPermissao?.('auditoria_access') || isSuperadmin;
        else if (path.startsWith('/backup')) allowed = temPermissao?.('backup_access') || isSuperadmin;
        else if (path.startsWith('/colaboradores')) allowed = temPermissao?.('colaboradores_access') || isSuperadmin;
        else allowed = true;

        setHasPermission(allowed);

        if (!allowed && path !== '/') {
          toast({ 
            variant: "destructive", 
            title: "Acesso Negado", 
            description: "Você não tem permissão para acessar este módulo." 
          });
        }
      } catch (err) {
        console.error('[ProtectedRoute] Error checking permissions:', err);
        if (mounted) setHasPermission(false);
      } finally {
        if (mounted) setChecking(false);
      }
    };

    if (!authLoading) {
      checkPermissions();
    }

    return () => { mounted = false; };
  }, [isAuthenticated, currentUser, selectedPerfil, isSuperadmin, location.pathname, authLoading, toast, temPermissao]);

  if (authLoading || checking) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isSuperadmin && !selectedPerfil) {
    return <Navigate to="/perfil-selection" replace />;
  }

  if (hasPermission === false && location.pathname !== '/') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;

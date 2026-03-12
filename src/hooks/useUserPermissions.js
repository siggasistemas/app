
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { validateUserOwnership, createAuthorizationError } from '@/lib/apiValidation';

export const useUserPermissions = (userId) => {
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchPermissions = async () => {
      if (!userId) {
        if (mounted) setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Get current authenticated user
        const { data: { user: authUser } } = await supabase.auth.getUser();
        
        if (!authUser) {
          throw createAuthorizationError('You must be logged in');
        }

        // Validate ownership (unless superadmin)
        const isSuperadmin = authUser.email === 'siggasistemas@gmail.com';
        if (!isSuperadmin && !validateUserOwnership(authUser.id, userId)) {
          throw createAuthorizationError('You don\'t have permission to view these permissions');
        }

        const { data, error: dbError } = await supabase
          .from('user_permissions')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (dbError && dbError.code !== 'PGRST116') throw dbError;
        
        if (mounted) {
          setPermissions(data || { estoque_access: false, mesas_access: false, vendas_access: false });
        }
      } catch (err) {
        console.error('[useUserPermissions] Error fetching permissions:', err);
        if (mounted) {
          if (err.code === 'AUTHORIZATION_ERROR') {
            setError('Unauthorized: You cannot view another user\'s permissions');
          } else {
            setError(err.message);
          }
          setPermissions({ estoque_access: false, mesas_access: false, vendas_access: false });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPermissions();

    return () => {
      mounted = false;
    };
  }, [userId]);

  return { permissions, loading, error };
};

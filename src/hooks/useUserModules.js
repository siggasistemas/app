
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { validateUserOwnership, createAuthorizationError } from '@/lib/apiValidation';

export const useUserModules = (userId) => {
  const [modulesAccess, setModulesAccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchModules = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Get current authenticated user
        const { data: { user: authUser } } = await supabase.auth.getUser();
        
        if (!authUser) {
          throw createAuthorizationError('You must be logged in');
        }

        // Validate ownership
        const isSuperadmin = authUser.email === 'siggasistemas@gmail.com';
        if (!isSuperadmin && !validateUserOwnership(authUser.id, userId)) {
          throw createAuthorizationError('You don\'t have permission to view these modules');
        }

        const { data, error: dbError } = await supabase
          .from('users')
          .select('modules_access')
          .eq('user_id', userId)
          .single();

        if (dbError) throw dbError;
        
        let parsedModules = { estoque: false, mesas: false, vendas: false };
        if (data?.modules_access) {
          if (typeof data.modules_access === 'string') {
            try { parsedModules = { ...parsedModules, ...JSON.parse(data.modules_access) }; } catch(e) { console.error(e); }
          } else {
            parsedModules = { ...parsedModules, ...data.modules_access };
          }
        }
        
        setModulesAccess(parsedModules);
      } catch (err) {
        console.error('[useUserModules] Error fetching modules:', err);
        if (err.code === 'AUTHORIZATION_ERROR') {
          setError('Unauthorized: You cannot view another user\'s modules');
        } else {
          setError(err.message);
        }
        setModulesAccess({ estoque: false, mesas: false, vendas: false });
      } finally {
        setLoading(false);
      }
    };

    fetchModules();
  }, [userId]);

  return { modulesAccess, loading, error };
};

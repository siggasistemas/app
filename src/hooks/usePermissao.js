
import { useAuth } from '@/contexts/AuthContext';

export const usePermissao = (permissaoChave) => {
  const { temPermissao } = useAuth();
  
  if (!temPermissao) return false;
  
  return temPermissao(permissaoChave);
};


import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (currentUser && currentUser.id) {
      const sessionUserId = sessionStorage.getItem('auth_user_id');
      if (sessionUserId && sessionUserId !== currentUser.id) {
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = '/login';
      }
    }
  }, [currentUser]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');
    
    try {
      const result = await login(email, password);
      
      if (result?.data?.user?.id) {
        sessionStorage.setItem('auth_user_id', result.data.user.id);
        sessionStorage.setItem('auth_timestamp', new Date().toISOString());
      }
      
      navigate('/');
    } catch (error) {
      if (error.message && error.message.includes('Conta Bloqueada')) {
        setErrorMessage(error.message);
      } else {
        toast({
          variant: "destructive",
          title: "Erro no login",
          description: error.message || "Verifique suas credenciais.",
        });
        setErrorMessage("Verifique suas credenciais.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-[#F9FAFB]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Card className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
          <div className="h-2 bg-blue-600 w-full" />
          <CardHeader className="space-y-3 text-center pb-6 pt-8">
            <CardTitle className="text-3xl font-extrabold tracking-tight text-gray-900">
              Entrar
            </CardTitle>
            <p className="text-gray-500 text-sm font-medium">
              Acesse sua conta para continuar
            </p>
          </CardHeader>
          <CardContent className="pb-8 px-8">
            {errorMessage && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <Alert variant="destructive" className="mb-6 bg-red-50 border-red-200 text-red-600 rounded-xl">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Acesso Negado</AlertTitle>
                  <AlertDescription className="text-sm font-medium">
                    {errorMessage}
                  </AlertDescription>
                </Alert>
              </motion.div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2 text-left">
                <Label htmlFor="email" className="font-semibold text-gray-700 ml-1">E-mail</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="seu@email.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 bg-gray-50/50"
                />
              </div>
              <div className="space-y-2 text-left">
                <Label htmlFor="password" className="font-semibold text-gray-700 ml-1">Senha</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 bg-gray-50/50"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]" 
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                {isSubmitting ? 'Verificando...' : 'Entrar no Sistema'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginPage;

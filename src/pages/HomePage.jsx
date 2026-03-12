
import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Package, Utensils, DollarSign, Settings, ArrowRight, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const profile = user?.profile || {};
  const modulesAccess = profile.modules_access || {};

  const allModules = [
    {
      name: 'Estoque',
      key: 'estoque',
      description: 'Gerencie produtos, estoque e inventário',
      icon: Package,
      color: 'from-blue-500 to-green-500',
      path: '/estoque'
    },
    {
      name: 'Mesas',
      key: 'mesas',
      description: 'Controle pedidos e status das mesas',
      icon: Utensils,
      color: 'from-red-500 to-yellow-500',
      path: '/mesas'
    },
    {
      name: 'Vendas',
      key: 'vendas',
      description: 'Análise de vendas e histórico',
      icon: DollarSign,
      color: 'from-blue-500 to-purple-500',
      path: '/vendas'
    },
    {
      name: 'Configurações',
      key: 'settings',
      description: 'Personalize o sistema',
      icon: Settings,
      color: 'from-gray-500 to-gray-700',
      path: '/settings',
      alwaysVisible: true
    }
  ];

  const visibleModules = allModules.filter(m => m.alwaysVisible || modulesAccess[m.key]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Dashboard - Sigga Sistemas</title>
        <meta name="description" content="Sistema de gestão premium para restaurantes" />
      </Helmet>

      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-background" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                Olá, {profile.full_name?.split(' ')[0] || 'Usuário'}!
              </h1>
              <p className="text-2xl lg:text-3xl text-primary font-semibold mb-4">
                Sigga Sistemas Premium
              </p>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Bem-vindo ao seu painel de controle. Acesse os módulos abaixo de acordo com as suas permissões.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="relative hidden lg:block"
            >
              <div className="aspect-video rounded-2xl overflow-hidden shadow-premium-lg">
                <img
                  src="https://images.unsplash.com/photo-1684675144506-b181f5209c5a"
                  alt="Gerenciamento de restaurante premium"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-secondary/20 rounded-full blur-3xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="py-16 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Módulos Disponíveis
            </h2>
          </motion.div>

          {visibleModules.length === 1 && visibleModules[0].key === 'settings' ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
               <ShieldAlert className="w-16 h-16 text-yellow-500 mb-4" />
               <h3 className="text-xl font-semibold text-foreground">Nenhum módulo disponível</h3>
               <p className="text-muted-foreground mt-2 max-w-md">
                 Você não possui acesso a nenhum módulo operacional no momento. Entre em contato com o administrador.
               </p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {visibleModules.map((module) => {
                const Icon = module.icon;
                return (
                  <motion.div
                    key={module.name}
                    variants={itemVariants}
                    whileHover={{ scale: 1.05, y: -8 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <Card
                      onClick={() => navigate(module.path)}
                      className="cursor-pointer shadow-premium hover:shadow-premium-hover transition-premium h-full group"
                    >
                      <CardHeader>
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${module.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-premium shadow-lg`}>
                          <Icon className="w-8 h-8 text-white" />
                        </div>
                        <CardTitle className="text-xl text-foreground">
                          {module.name}
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                          {module.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          variant="ghost"
                          className="w-full group-hover:bg-primary/10 transition-premium"
                        >
                          Acessar
                          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-premium" />
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;

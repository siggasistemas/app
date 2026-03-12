
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { Card, CardContent } from '@/components/ui/card';
import { Package, Utensils, TrendingUp, Users, Loader2, Shield, Activity, Database, UserSquare2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { selectedPerfil, isSuperadmin, temPermissao } = useAuth();
  const { permissions, loading } = useUserPermissions();
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const modules = [
    {
      id: 'estoque',
      title: 'Estoque',
      description: 'Gestão inteligente de inventário e produtos.',
      icon: Package,
      bgClass: 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB]', 
      shadowClass: 'hover:shadow-[#3B82F6]/30',
      path: '/estoque',
      show: permissions?.estoque_access || temPermissao?.('estoque_access') || isSuperadmin
    },
    {
      id: 'mesas',
      title: 'Mesas',
      description: 'Controle de salão, ocupação e pedidos.',
      icon: Utensils,
      bgClass: 'bg-gradient-to-br from-[#14B8A6] to-[#0D9488]', 
      shadowClass: 'hover:shadow-[#14B8A6]/30',
      path: '/mesas',
      show: permissions?.mesas_access || temPermissao?.('mesas_access') || isSuperadmin
    },
    {
      id: 'vendas',
      title: 'Vendas',
      description: 'Acompanhamento financeiro e faturamento.',
      icon: TrendingUp,
      bgClass: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706]', 
      shadowClass: 'hover:shadow-[#F59E0B]/30',
      path: '/vendas',
      show: permissions?.vendas_access || temPermissao?.('vendas_access') || isSuperadmin
    },
    {
      id: 'colaboradores',
      title: 'Colaboradores',
      description: 'Gerencie equipe e horários de trabalho.',
      icon: UserSquare2,
      bgClass: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9]', // Purple
      shadowClass: 'hover:shadow-[#8B5CF6]/30',
      path: '/colaboradores',
      show: temPermissao?.('colaboradores_access') || isSuperadmin
    },
    {
      id: 'usuarios',
      title: 'Usuários',
      description: 'Controle total de usuários do sistema.',
      icon: Users,
      bgClass: 'bg-gradient-to-br from-[#DB2777] to-[#BE185D]', 
      shadowClass: 'hover:shadow-[#DB2777]/30',
      path: '/usuarios',
      show: isSuperadmin || temPermissao?.('usuarios_access')
    },
    {
      id: 'perfis',
      title: 'Perfis',
      description: 'Gerenciamento de acessos internos e PINs.',
      icon: Shield,
      bgClass: 'bg-gradient-to-br from-[#A855F7] to-[#9333EA]', 
      shadowClass: 'hover:shadow-[#A855F7]/30',
      path: '/perfis',
      show: permissions?.perfis_access || temPermissao?.('perfis_access') || isSuperadmin
    },
    {
      id: 'auditoria',
      title: 'Auditoria & Logs',
      description: 'Histórico completo de ações do sistema.',
      icon: Activity,
      bgClass: 'bg-gradient-to-br from-[#06B6D4] to-[#0891B2]', 
      shadowClass: 'hover:shadow-[#06B6D4]/30',
      path: '/auditoria',
      show: temPermissao?.('auditoria_access') || isSuperadmin
    },
    {
      id: 'backup',
      title: 'Backup & Restauração',
      description: 'Faça backup de dados e restaure.',
      icon: Database,
      bgClass: 'bg-gradient-to-br from-[#64748B] to-[#475569]', 
      shadowClass: 'hover:shadow-[#64748B]/30',
      path: '/backup',
      show: temPermissao?.('backup_access') || isSuperadmin
    }
  ];

  const visibleModules = modules.filter(m => m.show);
  const displayName = selectedPerfil?.nome?.split(' ')[0] || 'Admin';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 text-center md:text-left">
          <motion.h1 
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight"
          >
            Bem-vindo, {displayName}!
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="text-lg text-gray-500 font-medium"
          >
            Escolha um módulo abaixo para gerenciar as operações da sua empresa.
          </motion.p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {visibleModules.map((module) => (
              <motion.div key={module.id} variants={itemVariants}>
                <Card 
                  className={`h-full border-0 shadow-lg ${module.bgClass} text-white cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${module.shadowClass} rounded-2xl overflow-hidden group`}
                  onClick={() => navigate(module.path)}
                >
                  <CardContent className="p-8 flex flex-col h-full justify-between relative z-10">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-bl-[100px] transition-transform group-hover:scale-110" />
                    
                    <div>
                      <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-inner group-hover:bg-white/30 transition-colors backdrop-blur-sm">
                        <module.icon className="w-8 h-8 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold mb-2 tracking-tight drop-shadow-sm">{module.title}</h2>
                      <p className="text-white/90 text-sm font-medium mb-8">
                        {module.description}
                      </p>
                    </div>
                    <div className="flex items-center text-sm font-bold opacity-90 group-hover:opacity-100 group-hover:translate-x-2 transition-all">
                      Acessar <span className="ml-1">→</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            {visibleModules.length === 0 && (
              <div className="col-span-full text-center py-24 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Sem Acesso</h3>
                <p className="text-gray-500 font-medium">Você não possui permissão para acessar os módulos deste sistema.</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

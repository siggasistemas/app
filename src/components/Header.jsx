
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { Button } from '@/components/ui/button';
import { 
  Menu, X, LogOut, Home, Package, Utensils, 
  TrendingUp, Users, Shield, Loader2, User, Database, Activity, UserSquare2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
  const { currentUser, selectedPerfil, isSuperadmin, logout, isAuthenticated, temPermissao } = useAuth();
  const { permissions, loading: permsLoading } = useUserPermissions(currentUser?.id);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const location = useLocation();

  const showNavigation = isAuthenticated && (isSuperadmin || selectedPerfil);

  const getNavLinks = () => {
    if (!showNavigation) return [];

    const links = [{ name: 'Dashboard', path: '/', icon: Home }];
    
    if (permsLoading) return links;

    if (permissions?.estoque_access || temPermissao?.('estoque_access') || isSuperadmin) {
      links.push({ name: 'Estoque', path: '/estoque', icon: Package });
    }
    if (permissions?.mesas_access || temPermissao?.('mesas_access') || isSuperadmin) {
      links.push({ name: 'Mesas', path: '/mesas', icon: Utensils });
    }
    if (permissions?.vendas_access || temPermissao?.('vendas_access') || isSuperadmin) {
      links.push({ name: 'Vendas', path: '/vendas', icon: TrendingUp });
    }
    if (temPermissao?.('colaboradores_access') || isSuperadmin) {
      links.push({ name: 'Colaboradores', path: '/colaboradores', icon: UserSquare2 });
    }
    if (permissions?.perfis_access || temPermissao?.('perfis_access') || isSuperadmin) {
      links.push({ name: 'Perfis', path: '/perfis', icon: Shield });
    }
    if (isSuperadmin || temPermissao?.('usuarios_access')) {
      links.push({ name: 'Usuários', path: '/usuarios', icon: Users });
    }
    if (temPermissao?.('auditoria_access') || isSuperadmin) {
      links.push({ name: 'Auditoria', path: '/auditoria', icon: Activity });
    }
    if (temPermissao?.('backup_access') || isSuperadmin) {
      links.push({ name: 'Backup', path: '/backup', icon: Database });
    }

    return links;
  };

  const navLinks = getNavLinks();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  const displayName = selectedPerfil?.nome || currentUser?.email?.split('@')[0] || 'Usuário';

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-2xl font-black tracking-tighter text-blue-600 group-hover:text-blue-700 transition-colors">SIGGA</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1.5 flex-wrap justify-center">
          {permsLoading && showNavigation ? (
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          ) : (
            navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link 
                  key={link.path} 
                  to={link.path}
                  className={`relative px-3 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 group ${
                    isActive ? 'text-blue-700 bg-blue-50/80 shadow-sm' : 'text-gray-500 hover:text-blue-600 hover:bg-gray-50'
                  }`}
                >
                  <link.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'}`} />
                  {link.name}
                  {isActive && (
                    <motion.div 
                      layoutId="header-active-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })
          )}
        </nav>

        {/* User Info & Actions */}
        <div className="hidden lg:flex items-center gap-4 flex-shrink-0">
          {isAuthenticated ? (
            <div className="relative">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 p-1.5 pr-3.5 rounded-full bg-white hover:bg-gray-50 border border-gray-100 shadow-sm hover:border-gray-200 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold shadow-inner">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-gray-700 hidden xl:block">{displayName}</span>
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden"
                  >
                    <div className="px-5 py-3 border-b border-gray-50 mb-2 bg-gray-50/50">
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-0.5">Logado como</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{currentUser?.email}</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full text-left px-5 py-2.5 text-sm text-red-600 hover:bg-red-50 font-bold flex items-center gap-2.5 transition-colors"
                    >
                      {isLoggingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                      Sair do sistema
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm h-10 px-6">
                Entrar
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <Button variant="ghost" size="icon" className="lg:hidden text-gray-600 hover:bg-gray-100 rounded-xl" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-gray-100 bg-white overflow-hidden shadow-xl"
          >
            <div className="p-4 space-y-2">
              {showNavigation && (
                <nav className="flex flex-col gap-1">
                  {navLinks.map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                      <Link 
                        key={link.path} 
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 text-sm font-bold p-3.5 rounded-xl transition-all ${
                          isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <link.icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                        {link.name}
                      </Link>
                    );
                  })}
                </nav>
              )}
              {isAuthenticated && (
                <div className="pt-4 mt-2 border-t border-gray-100">
                  <div className="flex items-center gap-3 p-4 mb-2 rounded-xl bg-gray-50 border border-gray-100">
                     <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                        <User className="w-5 h-5" />
                     </div>
                     <div>
                       <p className="text-sm font-bold text-gray-900">{displayName}</p>
                       <p className="text-xs font-medium text-gray-500">{currentUser?.email}</p>
                     </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    className="w-full flex items-center justify-start gap-3 h-12 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold rounded-xl" 
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogOut className="w-5 h-5" />}
                    Sair do Sistema
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;

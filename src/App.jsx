
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';
import ScrollToTop from '@/components/ScrollToTop';

import LoginPage from '@/pages/LoginPage';
import Dashboard from '@/pages/Dashboard';
import EstoqueModule from '@/pages/EstoqueModule';
import MesasModule from '@/pages/MesasModule';
import VendasModule from '@/pages/VendasModule';
import CaixaModule from '@/pages/CaixaModule';
import UsuariosModule from '@/pages/UsuariosModule';
import PerfilSelectionModal from '@/components/PerfilSelectionModal';
import PerfilsModule from '@/pages/PerfilsModule';
import AuditoriaModule from '@/pages/AuditoriaModule';
import BackupModule from '@/pages/BackupModule';
import ColaboradoresModule from '@/pages/ColaboradoresModule';

function AuthRedirector() {
  const { isAuthenticated, loading, currentUser, selectedPerfil, isSuperadmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    const sessionUserId = sessionStorage.getItem('auth_user_id');
    if (isAuthenticated && currentUser && sessionUserId) {
      if (sessionUserId !== currentUser.id) {
        sessionStorage.clear();
        localStorage.clear();
        navigate('/login', { replace: true });
        return;
      }
    }

    if (!isAuthenticated || !currentUser) {
      if (location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
      return;
    }

    if (isAuthenticated && !isSuperadmin && !selectedPerfil) {
      if (location.pathname !== '/perfil-selection') {
        navigate('/perfil-selection', { replace: true });
      }
      return;
    }

    if (isAuthenticated && location.pathname === '/login') {
      if (isSuperadmin || selectedPerfil) {
        navigate('/', { replace: true });
      } else {
        navigate('/perfil-selection', { replace: true });
      }
    }
  }, [isAuthenticated, loading, currentUser, selectedPerfil, isSuperadmin, location.pathname, navigate]);

  return null;
}

const AppRoutes = () => {
  const { selectedPerfil, isSuperadmin, isAuthenticated, loading } = useAuth();
  
  if (loading) return null;

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route path="/perfil-selection" element={
          isAuthenticated && !isSuperadmin && !selectedPerfil ? 
            <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-12"><PerfilSelectionModal /></div> : 
            <Navigate to="/" replace />
        } />

        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/estoque" element={
          <ProtectedRoute>
            <EstoqueModule />
          </ProtectedRoute>
        } />
        
        <Route path="/mesas" element={
          <ProtectedRoute>
            <MesasModule />
          </ProtectedRoute>
        } />
        
        <Route path="/vendas" element={
          <ProtectedRoute>
            <VendasModule />
          </ProtectedRoute>
        } />

        <Route path="/caixa" element={
          <ProtectedRoute>
            <CaixaModule />
          </ProtectedRoute>
        } />
        
        <Route path="/usuarios" element={
          <ProtectedRoute>
            <UsuariosModule />
          </ProtectedRoute>
        } />

        <Route path="/perfis" element={
          <ProtectedRoute>
            <PerfilsModule />
          </ProtectedRoute>
        } />

        <Route path="/auditoria" element={
          <ProtectedRoute>
            <AuditoriaModule />
          </ProtectedRoute>
        } />

        <Route path="/backup" element={
          <ProtectedRoute>
            <BackupModule />
          </ProtectedRoute>
        } />

        <Route path="/colaboradores" element={
          <ProtectedRoute>
            <ColaboradoresModule />
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AuthRedirector />
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative text-slate-800">
          <Header />
          <main className="flex-1 w-full relative">
            <AppRoutes />
          </main>
          <Footer />
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

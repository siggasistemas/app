
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/CustomAuthContext';
import { Settings, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const SettingsModule = () => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Configurações - Sigga Sistemas</title>
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Configurações</h1>
          <p className="text-muted-foreground">Personalize seu sistema e gerencie acessos</p>
        </div>

        <div className="space-y-6">
          <Card className="shadow-premium">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Settings className="w-6 h-6 text-primary" />
                <div>
                  <CardTitle>Geral</CardTitle>
                  <CardDescription>Configurações básicas do sistema</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Configurações gerais estarão aqui.</p>
            </CardContent>
          </Card>

          {user?.role === 'admin' && (
            <Card className="shadow-premium">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Users className="w-6 h-6 text-primary" />
                  <div>
                    <CardTitle>Gerenciamento de Usuários e Módulos</CardTitle>
                    <CardDescription>Atribua permissões aos usuários autenticados no Supabase Auth</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Controle quais usuários têm acesso aos módulos de Estoque, Mesas e Vendas.
                </p>
                <Link to="/gerenciar-usuarios">
                  <Button className="w-full sm:w-auto">Gerenciar Permissões</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsModule;

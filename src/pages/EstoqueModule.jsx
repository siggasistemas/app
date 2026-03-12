
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PackagePlus, Search, Edit2, Trash2, ShieldAlert, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePermissao } from '@/hooks/usePermissao';

const mockProducts = [
  { id: 1, name: 'Refrigerante Cola 350ml', category: 'Bebidas', price: 5.50, stock: 120 },
  { id: 2, name: 'Hambúrguer Artesanal', category: 'Lanches', price: 28.90, stock: 45 },
  { id: 3, name: 'Porção de Fritas', category: 'Acompanhamentos', price: 18.00, stock: 80 },
  { id: 4, name: 'Suco Natural Laranja', category: 'Bebidas', price: 8.00, stock: 30 },
  { id: 5, name: 'Bolo de Chocolate', category: 'Sobremesas', price: 12.50, stock: 15 },
  { id: 6, name: 'Água Mineral 500ml', category: 'Bebidas', price: 4.00, stock: 200 },
];

const EstoqueModule = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const temPermissaoCadastrar = usePermissao('cadastrar_produtos');

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate('/login');
    }
  }, [isAuthenticated, currentUser, navigate]);

  const handleAction = () => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
    });
  };

  const filteredProducts = mockProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl shadow-sm">
              <Package className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Estoque</h1>
              <p className="text-gray-500 font-medium">Gerenciamento de produtos e inventário</p>
            </div>
          </div>
          <div className="flex w-full md:w-auto gap-3 flex-col sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input 
                placeholder="Buscar produtos..." 
                className="pl-10 h-12 bg-white border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-blue-500 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {temPermissaoCadastrar && (
              <Button onClick={handleAction} className="bg-blue-600 hover:bg-blue-700 text-white h-12 px-6 rounded-xl shadow-sm hover:shadow-md transition-all font-bold whitespace-nowrap">
                <PackagePlus className="w-5 h-5 mr-2" />
                Novo Produto
              </Button>
            )}
          </div>
        </div>

        {!temPermissaoCadastrar && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3 text-blue-800 font-medium">
            <ShieldAlert className="w-5 h-5 text-blue-600" />
            Você não tem permissão para cadastrar produtos.
          </div>
        )}

        {/* Products Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredProducts.map((product) => (
            <motion.div key={product.id} variants={itemVariants}>
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-200 transition-all duration-300 group overflow-hidden h-full flex flex-col hover:-translate-y-1">
                <div className="h-2 bg-blue-500 w-full opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                      {product.name.charAt(0)}
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${product.stock < 50 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                      {product.stock} un
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 text-lg mb-1 leading-tight">{product.name}</h3>
                  <p className="text-gray-500 text-sm font-medium mb-4">{product.category}</p>
                  
                  <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="font-extrabold text-blue-600 text-xl">
                      R$ {product.price.toFixed(2)}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={handleAction} className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={handleAction} className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-500">
              <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="font-medium">Nenhum produto encontrado com "{searchTerm}"</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default EstoqueModule;

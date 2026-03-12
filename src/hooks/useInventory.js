
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { validateRequestAuthorization } from '@/lib/apiValidation';

export const useInventory = (currentUser = null) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      // Validate authorization if user context is provided
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        
        if (!validation.authorized) {
          throw new Error(validation.error);
        }
      }

      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (fetchError) throw fetchError;
      setProducts(data || []);
    } catch (err) {
      console.error('[useInventory] Error fetching products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();

    const subscription = supabase
      .channel('products_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        getProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [currentUser?.id]);

  const addProduct = async (product) => {
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        if (!validation.authorized) throw new Error(validation.error);
      }

      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('[useInventory] Error adding product:', err);
      throw err;
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        if (!validation.authorized) throw new Error(validation.error);
      }

      const { data, error } = await supabase
        .from('products')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('[useInventory] Error updating product:', err);
      throw err;
    }
  };

  const deleteProduct = async (id) => {
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        if (!validation.authorized) throw new Error(validation.error);
      }

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.error('[useInventory] Error deleting product:', err);
      throw err;
    }
  };

  const getProductById = (id) => products.find(product => product.id === id);

  const searchProducts = (query) => {
    if (!query) return products;
    const lowerQuery = query.toLowerCase();
    return products.filter(product => 
      product.name?.toLowerCase().includes(lowerQuery) ||
      product.category?.toLowerCase().includes(lowerQuery) ||
      product.description?.toLowerCase().includes(lowerQuery)
    );
  };

  const filterByCategory = (category) => {
    if (!category || category === 'all') return products;
    return products.filter(product => product.category === category);
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return 'out';
    if (stock <= 10) return 'low';
    return 'good';
  };

  return {
    products,
    loading,
    error,
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    searchProducts,
    filterByCategory,
    getStockStatus
  };
};

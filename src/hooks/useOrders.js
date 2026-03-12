
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { validateRequestAuthorization } from '@/lib/apiValidation';

export const useOrders = (currentUser = null) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        
        if (!validation.authorized) {
          throw new Error(validation.error);
        }
      }

      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (fetchError) throw fetchError;
      setOrders(data || []);
    } catch (err) {
      console.error('[useOrders] Error fetching orders:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrders();

    const subscription = supabase
      .channel('orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        getOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [currentUser?.id]);

  const addOrder = async (orderData) => {
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        if (!validation.authorized) throw new Error(validation.error);
      }

      const newOrder = {
        ...orderData,
        status: 'preparing'
      };
      
      if (newOrder.tableNumber) {
        newOrder.table_number = newOrder.tableNumber;
        delete newOrder.tableNumber;
      }

      const { data, error } = await supabase
        .from('orders')
        .insert([newOrder])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('[useOrders] Error adding order:', err);
      throw err;
    }
  };

  const updateOrder = async (id, updates) => {
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        if (!validation.authorized) throw new Error(validation.error);
      }

      const { data, error } = await supabase
        .from('orders')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      
      if (updates.status === 'paid') {
        const order = orders.find(o => o.id === id);
        if (order) {
          await supabase.from('sales').insert([{
            order_id: id,
            total_amount: order.total || updates.total || 0,
            payment_method: 'undefined'
          }]);
        }
      }
      
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('[useOrders] Error updating order:', err);
      throw err;
    }
  };

  const deleteOrder = async (id) => {
    try {
      if (currentUser) {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const validation = validateRequestAuthorization(authUser, currentUser.id);
        if (!validation.authorized) throw new Error(validation.error);
      }

      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.error('[useOrders] Error deleting order:', err);
      throw err;
    }
  };

  const getOrdersByStatus = (status) => {
    if (!status || status === 'all') return orders;
    return orders.filter(order => order.status === status);
  };

  const createOrder = addOrder;
  const getOrderById = (id) => orders.find(order => order.id === id);
  
  const getOrdersByTable = (tableNumber) => {
    return orders.filter(order => 
      (order.table_number === tableNumber || order.tableNumber === tableNumber) && 
      order.status !== 'paid' && 
      order.status !== 'cancelled'
    );
  };
  
  const getActiveOrders = () => {
    return orders.filter(order => 
      order.status !== 'paid' && 
      order.status !== 'cancelled'
    );
  };
  
  const getCompletedOrders = () => {
    return orders.filter(order => order.status === 'paid');
  };
  
  const updateOrderStatus = (id, status) => updateOrder(id, { status });

  const getTableStatus = (tableNumber) => {
    const tableOrders = getOrdersByTable(tableNumber);
    if (tableOrders.length === 0) return 'empty';
    
    const hasPreparingOrders = tableOrders.some(order => order.status === 'preparing');
    const hasReadyOrders = tableOrders.some(order => order.status === 'ready');
    const hasServedOrders = tableOrders.some(order => order.status === 'served');
    
    if (hasPreparingOrders) return 'occupied';
    if (hasReadyOrders) return 'waiting';
    if (hasServedOrders) return 'served';
    
    return 'empty';
  };

  return {
    orders,
    loading,
    error,
    getOrders,
    addOrder,
    createOrder,
    updateOrder,
    deleteOrder,
    getOrdersByStatus,
    getOrderById,
    getOrdersByTable,
    getActiveOrders,
    getCompletedOrders,
    updateOrderStatus,
    getTableStatus
  };
};

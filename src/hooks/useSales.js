
import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { validateRequestAuthorization } from '@/lib/apiValidation';

export const useSales = (currentUser = null) => {
  const [salesData, setSalesData] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSalesAndOrders = async () => {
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

      const [salesRes, ordersRes] = await Promise.all([
        supabase.from('sales').select('*').order('completed_at', { ascending: false }),
        supabase.from('orders').select('*').eq('status', 'paid').order('created_at', { ascending: false })
      ]);

      if (salesRes.error) throw salesRes.error;
      if (ordersRes.error) throw ordersRes.error;

      setSalesData(salesRes.data || []);
      setOrders(ordersRes.data || []);
    } catch (err) {
      console.error('[useSales] Error fetching sales data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesAndOrders();

    const salesSubscription = supabase
      .channel('sales_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => {
        fetchSalesAndOrders();
      })
      .subscribe();

    const ordersSubscription = supabase
      .channel('completed_orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchSalesAndOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(salesSubscription);
      supabase.removeChannel(ordersSubscription);
    };
  }, [currentUser?.id]);

  const getSalesData = () => salesData;

  const getSalesForPeriod = (periodDays) => {
    const now = new Date();
    const periodStart = new Date(now.getTime() - (periodDays * 24 * 60 * 60 * 1000));
    
    return orders.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate >= periodStart;
    });
  };

  const getTodaysSales = () => getSalesForPeriod(1);
  const getWeeklySales = () => getSalesForPeriod(7);
  const getMonthlySales = () => getSalesForPeriod(30);

  const calculateTotal = (salesOrders) => {
    return salesOrders.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);
  };

  const calculateAverage = (salesOrders) => {
    if (salesOrders.length === 0) return 0;
    return calculateTotal(salesOrders) / salesOrders.length;
  };

  const getTopProducts = (salesOrders, limit = 5) => {
    const productCounts = {};
    
    salesOrders.forEach(order => {
      const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
      
      items?.forEach(item => {
        if (productCounts[item.productName]) {
          productCounts[item.productName].quantity += item.quantity;
          productCounts[item.productName].revenue += item.price * item.quantity;
        } else {
          productCounts[item.productName] = {
            name: item.productName,
            quantity: item.quantity,
            revenue: item.price * item.quantity
          };
        }
      });
    });

    return Object.values(productCounts)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit);
  };

  const todaysSalesOrders = useMemo(() => getTodaysSales(), [orders]);
  const weeklySalesOrders = useMemo(() => getWeeklySales(), [orders]);
  const monthlySalesOrders = useMemo(() => getMonthlySales(), [orders]);

  const stats = useMemo(() => ({
    today: {
      total: calculateTotal(todaysSalesOrders),
      count: todaysSalesOrders.length,
      average: calculateAverage(todaysSalesOrders)
    },
    week: {
      total: calculateTotal(weeklySalesOrders),
      count: weeklySalesOrders.length,
      average: calculateAverage(weeklySalesOrders)
    },
    month: {
      total: calculateTotal(monthlySalesOrders),
      count: monthlySalesOrders.length,
      average: calculateAverage(monthlySalesOrders)
    },
    topProducts: getTopProducts(orders)
  }), [todaysSalesOrders, weeklySalesOrders, monthlySalesOrders, orders]);

  const filterOrdersByStatus = (status) => {
    if (!status || status === 'all') return orders;
    return orders.filter(order => order.status === status);
  };

  return {
    salesData,
    todaysSales: todaysSalesOrders,
    weeklySales: weeklySalesOrders,
    monthlySales: monthlySalesOrders,
    loading,
    error,
    getSalesData,
    getTodaysSales,
    getWeeklySales,
    getMonthlySales,
    stats,
    filterOrdersByStatus
  };
};

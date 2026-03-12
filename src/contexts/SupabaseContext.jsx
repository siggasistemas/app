
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const SupabaseContext = createContext(null);

export const SupabaseProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    restaurant_name: 'Meu Restaurante',
    currency: 'BRL',
    locale: 'pt-BR',
    tables_count: 12
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from('settings').select('*').limit(1).single();
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching settings:', error);
      }
      if (data) {
        setSettings(data);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .upsert([{ ...settings, ...newSettings }])
        .select()
        .single();
      
      if (error) throw error;
      if (data) setSettings(data);
    } catch (err) {
      console.error('Failed to update settings:', err);
      throw err;
    }
  };

  return (
    <SupabaseContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabaseContext = () => useContext(SupabaseContext);

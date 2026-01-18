// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// ТВОИ КЛЮЧИ
const supabaseUrl = 'https://manxfdbdrdxkbmdkwxas.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hbnhmZGJkcmR4a2JtZGt3eGFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgzMDIzNjcsImV4cCI6MjA4Mzg3ODM2N30.uuYXEP6ucNmdTDA8cfflpUywSaMIUorSOb-Ui7vjSqc';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hbnhmZGJkcmR4a2JtZGt3eGFzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODMwMjM2NywiZXhwIjoyMDgzODc4MzY3fQ.2ennXGkYVIAkm0T9HbKeNvzWoAKOJNWe8LLcXkTFEXs';

// КЛИЕНТЫ
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true }
});

const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false }
});

// АУТЕНТИФИКАЦИЯ
export const auth = {
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  },

  signInWithGoogle: async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback` }
    });
    if (error) throw error;
    return data;
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  getSession: async () => {
    return await supabase.auth.getSession();
  },

  getUser: async () => {
    return await supabase.auth.getUser();
  },

  // Получить всех пользователей (админы)
  getAllUsers: async () => {
    try {
      const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();
      if (error) throw error;
      
      // Получаем роли для каждого пользователя
      const usersWithRoles = await Promise.all(
        users.map(async (user: any) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .single();
          
          return {
            id: user.id,
            email: user.email,
            created_at: user.created_at,
            role: roleData?.role || 'user'
          };
        })
      );
      
      return usersWithRoles;
    } catch (error) {
      console.error('Ошибка получения пользователей:', error);
      return [];
    }
  },

  // Проверка админа
  isAdmin: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();
      
      return !error && data?.role === 'admin';
    } catch (error) {
      return false;
    }
  }
};

// РОЛИ
export const roles = {
  setAdmin: async (userId: string, makeAdmin: boolean) => {
    const { data, error } = await supabase
      .from('user_roles')
      .upsert({
        user_id: userId,
        role: makeAdmin ? 'admin' : 'user',
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });
    
    if (error) throw error;
    return data;
  }
};

// ОПЕРАЦИИ С ДАННЫМИ
export const db = {
  // ТОВАРЫ
  products: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },

    create: async (productData: any) => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Только админы могут создавать товары');
      
      const { data, error } = await supabase
        .from('products')
        .insert([{
          ...productData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    update: async (id: string, updates: any) => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Только админы могут обновлять товары');
      
      const { data, error } = await supabase
        .from('products')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    delete: async (id: string) => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Только админы могут удалять товары');
      
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return true;
    }
  },

  // ЗАКАЗЫ
  orders: {
    getAll: async () => {
      const isAdmin = await auth.isAdmin();
      let query = supabase.from('orders').select('*');
      
      // Если не админ, показываем только свои заказы
      if (!isAdmin) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          query = query.eq('user_id', user.id);
        }
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },

    create: async (orderData: any) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Войдите для создания заказа');
      
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          ...orderData,
          user_id: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    updateStatus: async (id: string, status: string) => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Только админы могут обновлять статусы');
      
      const { data, error } = await supabase
        .from('orders')
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  },

  // ОТЗЫВЫ
  reviews: {
    getForModeration: async () => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Доступ только для админов');
      
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },

    moderate: async (id: string, approved: boolean) => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Только админы могут модерировать отзывы');
      
      const { data, error } = await supabase
        .from('reviews')
        .update({ approved })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  },

  // НАСТРОЙКИ
  settings: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*');
      if (error) throw error;
      
      const settings: Record<string, string> = {};
      data?.forEach(setting => {
        settings[setting.key] = setting.value;
      });
      
      return settings;
    },

    set: async (key: string, value: string) => {
      const isAdmin = await auth.isAdmin();
      if (!isAdmin) throw new Error('Только админы могут менять настройки');
      
      const { data, error } = await supabase
        .from('site_settings')
        .upsert({
          key,
          value,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'key'
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  }
};

// УТИЛИТЫ
export const formatPrice = (price: number) => {
  return price.toLocaleString('ru-RU') + '₽';
};
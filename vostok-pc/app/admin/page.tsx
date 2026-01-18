// app/admin/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db, auth, roles } from '@/lib/supabase';
import { Package, ShoppingCart, Star, Settings, Users, BarChart3, Plus, Edit, Trash2, Check, X, Search, Filter, Download } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'users' | 'reviews' | 'settings'>('orders');
  
  // Данные
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  
  // Формы
  const [newProduct, setNewProduct] = useState({ name: '', price: 0, category: 'cpu', brand: '', description: '', stock: 0 });
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editingSettings, setEditingSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    checkAccess();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [activeTab, isAdmin]);

  const checkAccess = async () => {
    try {
      const { data: session } = await auth.getSession();
      if (!session?.session) {
        router.push('/');
        return;
      }
      
      setUser(session.session.user);
      const adminStatus = await roles.isAdmin();
      setIsAdmin(adminStatus);
      
      if (!adminStatus) {
        router.push('/');
        return;
      }
    } catch (error) {
      console.error('Ошибка проверки доступа:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      if (activeTab === 'products') {
        const data = await db.products.getAll();
        setProducts(data);
      } else if (activeTab === 'orders') {
        const data = await db.orders.getAll();
        setOrders(data);
      } else if (activeTab === 'users') {
        const data = await auth.getAllUsers();
        setAllUsers(data);
      } else if (activeTab === 'reviews') {
        const data = await db.reviews.getForModeration();
        setReviews(data);
      } else if (activeTab === 'settings') {
        const data = await db.settings.getAll();
        setSiteSettings(data);
        setEditingSettings(data);
      }
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      alert('Ошибка загрузки данных: ' + (error as Error).message);
    }
  };

  // ========== ТОВАРЫ ==========
  const createProduct = async () => {
    try {
      await db.products.create(newProduct);
      alert('Товар создан!');
      setNewProduct({ name: '', price: 0, category: 'cpu', brand: '', description: '', stock: 0 });
      loadData();
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  const updateProduct = async () => {
    try {
      await db.products.update(editingProduct.id, editingProduct);
      alert('Товар обновлён!');
      setEditingProduct(null);
      loadData();
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  const deleteProduct = async (id: string) => {
    if (confirm('Удалить товар?')) {
      try {
        await db.products.delete(id);
        alert('Товар удалён!');
        loadData();
      } catch (error: any) {
        alert('Ошибка: ' + error.message);
      }
    }
  };

  // ========== ЗАКАЗЫ ==========
  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await db.orders.updateStatus(orderId, status);
      alert('Статус обновлён!');
      loadData();
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  // ========== ОТЗЫВЫ ==========
  const moderateReview = async (reviewId: string, approved: boolean) => {
    try {
      await db.reviews.moderate(reviewId, approved);
      alert(approved ? 'Отзыв одобрен!' : 'Отзыв отклонён!');
      loadData();
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  // ========== НАСТРОЙКИ ==========
  const saveSettings = async () => {
    try {
      for (const [key, value] of Object.entries(editingSettings)) {
        await db.settings.set(key, value);
      }
      alert('Настройки сохранены!');
      loadData();
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  // ========== ПОЛЬЗОВАТЕЛИ ==========
  const toggleAdmin = async (userId: string, currentRole: string) => {
    try {
      await roles.setAdmin(userId, currentRole !== 'admin');
      alert('Роль пользователя изменена!');
      loadData();
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-green-500 mx-auto mb-4"></div>
          <p>Проверка доступа...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null; // Редирект произойдёт в useEffect
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Шапка админки */}
      <div className="bg-gray-900 border-b border-green-900/30">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Админ-панель VOSTOK PC</h1>
              <p className="text-gray-400">Управление сайтом</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400">{user?.email}</p>
              <button onClick={() => auth.signOut()} className="mt-2 text-red-400 hover:text-red-300">
                Выйти
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Табы */}
        <div className="flex flex-wrap gap-2 mb-8">
          <TabButton active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} icon={<ShoppingCart />}>
            Заказы ({orders.length})
          </TabButton>
          <TabButton active={activeTab === 'products'} onClick={() => setActiveTab('products')} icon={<Package />}>
            Товары ({products.length})
          </TabButton>
          <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users />}>
            Пользователи
          </TabButton>
          <TabButton active={activeTab === 'reviews'} onClick={() => setActiveTab('reviews')} icon={<Star />}>
            Отзывы ({reviews.length})
          </TabButton>
          <TabButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings />}>
            Настройки
          </TabButton>
        </div>

        {/* Контент табов */}
        <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-6">
          {/* === ЗАКАЗЫ === */}
          {activeTab === 'orders' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Управление заказами</h2>
                <div className="flex gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                    <input type="text" placeholder="Поиск заказов..." className="pl-10 pr-4 py-2 bg-gray-800 rounded w-64" />
                  </div>
                  <button className="px-4 py-2 border border-gray-700 rounded flex items-center gap-2">
                    <Filter size={18} /> Фильтр
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-900">
                      <th className="p-3 text-left">ID</th>
                      <th className="p-3 text-left">Клиент</th>
                      <th className="p-3 text-left">Сумма</th>
                      <th className="p-3 text-left">Статус</th>
                      <th className="p-3 text-left">Оплата</th>
                      <th className="p-3 text-left">Дата</th>
                      <th className="p-3 text-left">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id} className="border-b border-gray-800 hover:bg-gray-900/30">
                        <td className="p-3 font-mono text-sm">#{order.id.slice(0, 8)}</td>
                        <td className="p-3">
                          <div>{order.user_email}</div>
                          {order.user_phone && <div className="text-gray-400 text-sm">{order.user_phone}</div>}
                        </td>
                        <td className="p-3 font-bold">{order.total_price?.toLocaleString()}₽</td>
                        <td className="p-3">
                          <select value={order.status} onChange={e => updateOrderStatus(order.id, e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded px-2 py-1">
                            <option value="pending">Ожидание</option>
                            <option value="processing">В обработке</option>
                            <option value="shipped">Отправлен</option>
                            <option value="delivered">Доставлен</option>
                            <option value="cancelled">Отменён</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded text-xs ${order.payment_status === 'paid' ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                            {order.payment_status === 'paid' ? 'Оплачен' : 'Не оплачен'}
                          </span>
                        </td>
                        <td className="p-3 text-gray-400 text-sm">
                          {new Date(order.created_at).toLocaleDateString('ru-RU')}
                        </td>
                        <td className="p-3">
                          <button className="p-2 hover:bg-gray-800 rounded">
                            <Edit size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === ТОВАРЫ === */}
          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Управление товарами</h2>
                <button onClick={() => setEditingProduct({})} className="px-4 py-2 bg-green-600 rounded flex items-center gap-2">
                  <Plus size={18} /> Добавить товар
                </button>
              </div>

              {/* Форма создания/редактирования */}
              {(editingProduct !== null) && (
                <div className="mb-8 p-6 bg-gray-800/50 rounded-xl border border-green-500/30">
                  <h3 className="text-xl font-bold mb-4">{editingProduct.id ? 'Редактировать товар' : 'Новый товар'}</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <input type="text" placeholder="Название" value={editingProduct.name || ''}
                      onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                      className="p-3 bg-gray-900 rounded" />
                    
                    <input type="number" placeholder="Цена" value={editingProduct.price || 0}
                      onChange={e => setEditingProduct({...editingProduct, price: parseInt(e.target.value) || 0})}
                      className="p-3 bg-gray-900 rounded" />
                    
                    <select value={editingProduct.category || 'cpu'}
                      onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                      className="p-3 bg-gray-900 rounded">
                      <option value="cpu">Процессор</option>
                      <option value="gpu">Видеокарта</option>
                      <option value="ram">ОЗУ</option>
                      <option value="ssd">SSD</option>
                      <option value="mb">Материнская плата</option>
                      <option value="psu">Блок питания</option>
                      <option value="cooler">Охлаждение</option>
                      <option value="case">Корпус</option>
                    </select>
                    
                    <input type="text" placeholder="Бренд" value={editingProduct.brand || ''}
                      onChange={e => setEditingProduct({...editingProduct, brand: e.target.value})}
                      className="p-3 bg-gray-900 rounded" />
                    
                    <textarea placeholder="Описание" value={editingProduct.description || ''}
                      onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                      className="p-3 bg-gray-900 rounded md:col-span-2" rows={3} />
                    
                    <input type="number" placeholder="Количество" value={editingProduct.stock || 0}
                      onChange={e => setEditingProduct({...editingProduct, stock: parseInt(e.target.value) || 0})}
                      className="p-3 bg-gray-900 rounded" />
                  </div>
                  
                  <div className="flex gap-4 mt-6">
                    <button onClick={editingProduct.id ? updateProduct : createProduct}
                      className="px-6 py-3 bg-green-600 rounded flex items-center gap-2">
                      {editingProduct.id ? 'Сохранить' : 'Создать'}
                    </button>
                    <button onClick={() => setEditingProduct(null)}
                      className="px-6 py-3 bg-gray-800 rounded">
                      Отмена
                    </button>
                  </div>
                </div>
              )}

              {/* Список товаров */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <div key={product.id} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{product.name}</h3>
                        <div className="text-sm text-gray-400">{product.brand} • {product.category}</div>
                      </div>
                      <div className="text-2xl font-bold text-green-400">{product.price.toLocaleString()}₽</div>
                    </div>
                    
                    <p className="text-gray-300 mb-4">{product.description}</p>
                    
                    <div className="text-sm text-gray-400 mb-6">
                      В наличии: {product.stock} шт.
                    </div>
                    
                    <div className="flex gap-2">
                      <button onClick={() => setEditingProduct(product)}
                        className="flex-1 py-2 bg-blue-900/30 text-blue-400 rounded">
                        <Edit size={16} className="inline mr-2" /> Изменить
                      </button>
                      <button onClick={() => deleteProduct(product.id)}
                        className="flex-1 py-2 bg-red-900/30 text-red-400 rounded">
                        <Trash2 size={16} className="inline mr-2" /> Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === ПОЛЬЗОВАТЕЛИ === */}
          {activeTab === 'users' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Управление пользователями</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-900">
                      <th className="p-3 text-left">Email</th>
                      <th className="p-3 text-left">Дата регистрации</th>
                      <th className="p-3 text-left">Роль</th>
                      <th className="p-3 text-left">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map(user => (
                      <tr key={user.id} className="border-b border-gray-800">
                        <td className="p-3">{user.email}</td>
                        <td className="p-3 text-gray-400">
                          {new Date(user.created_at).toLocaleDateString('ru-RU')}
                        </td>
                        <td className="p-3">
                          <span className={`px-3 py-1 rounded ${user.role === 'admin' ? 'bg-green-900/30 text-green-400' : 'bg-gray-800 text-gray-400'}`}>
                            {user.role === 'admin' ? 'Админ' : 'Пользователь'}
                          </span>
                        </td>
                        <td className="p-3">
                          <button onClick={() => toggleAdmin(user.id, user.role)}
                            className={`px-4 py-2 rounded ${user.role === 'admin' ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'}`}>
                            {user.role === 'admin' ? 'Снять админа' : 'Назначить админом'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === ОТЗЫВЫ === */}
          {activeTab === 'reviews' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Модерация отзывов</h2>
              
              <div className="space-y-6">
                {reviews.map(review => (
                  <div key={review.id} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-bold">{review.user_email}</div>
                        <div className="text-yellow-400">
                          {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">
                        {new Date(review.created_at).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                    
                    <p className="mb-6">{review.text}</p>
                    
                    <div className="flex gap-4">
                      <button onClick={() => moderateReview(review.id, true)}
                        className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 ${review.approved ? 'bg-green-900' : 'bg-green-900/30 hover:bg-green-900'}`}>
                        <Check size={18} /> {review.approved ? 'Одобрено' : 'Одобрить'}
                      </button>
                      <button onClick={() => moderateReview(review.id, false)}
                        className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 ${!review.approved && !review.approved ? 'bg-red-900' : 'bg-red-900/30 hover:bg-red-900'}`}>
                        <X size={18} /> Отклонить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === НАСТРОЙКИ === */}
          {activeTab === 'settings' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Настройки сайта</h2>
                <button onClick={saveSettings} className="px-6 py-3 bg-green-600 rounded">
                  Сохранить все
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <SettingField label="Телефон поддержки" value={editingSettings.contact_phone || ''}
                  onChange={value => setEditingSettings({...editingSettings, contact_phone: value})} />
                
                <SettingField label="Email поддержки" value={editingSettings.contact_email || ''}
                  onChange={value => setEditingSettings({...editingSettings, contact_email: value})} />
                
                <SettingField label="Телефон для СБП" value={editingSettings.sbp_phone || ''}
                  onChange={value => setEditingSettings({...editingSettings, sbp_phone: value})} />
                
                <SettingField label="Номер карты" value={editingSettings.card_number || ''}
                  onChange={value => setEditingSettings({...editingSettings, card_number: value})} />
                
                <SettingField label="Название банка" value={editingSettings.bank_name || ''}
                  onChange={value => setEditingSettings({...editingSettings, bank_name: value})} />
                
                <SettingField label="Стоимость доставки" value={editingSettings.delivery_price || ''}
                  onChange={value => setEditingSettings({...editingSettings, delivery_price: value})} />
                
                <SettingField label="Служба доставки" value={editingSettings.delivery_service || ''}
                  onChange={value => setEditingSettings({...editingSettings, delivery_service: value})} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, children }: any) {
  return (
    <button onClick={onClick}
      className={`px-6 py-3 rounded-lg flex items-center gap-3 ${active ? 'bg-green-900/30 border border-green-700' : 'bg-gray-900 hover:bg-gray-800'}`}>
      {icon}
      {children}
    </button>
  );
}

function SettingField({ label, value, onChange }: any) {
  return (
    <div>
      <label className="block mb-2 text-gray-400">{label}</label>
      <input type="text" value={value} onChange={e => onChange(e.target.value)}
        className="w-full p-3 bg-gray-900 rounded border border-gray-700" />
    </div>
  );
}
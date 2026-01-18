// app/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/supabase';
import { Cpu, Gpu, MemoryStick, HardDrive, Monitor, Shield, Truck, CreditCard } from 'lucide-react';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, any>>({});
  const [total, setTotal] = useState(0);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Проверяем пользователя
    const { data: session } = await auth.getSession();
    setUser(session?.session?.user);

    // Загружаем товары
    const { data: prods } = await db.products.getAll();
    setProducts(prods || []);
  };

  // Группируем товары по категориям
  const productsByCategory: Record<string, any[]> = {};
  products.forEach(product => {
    if (!productsByCategory[product.category]) {
      productsByCategory[product.category] = [];
    }
    productsByCategory[product.category].push(product);
  });

  // Выбор компонента
  const selectComponent = (category: string, product: any) => {
    setSelected(prev => ({ ...prev, [category]: product }));
    
    // Пересчитываем сумму
    let sum = 0;
    const newSelected = { ...selected, [category]: product };
    Object.values(newSelected).forEach((p: any) => {
      sum += p?.price || 0;
    });
    setTotal(sum);
  };

  // Создание заказа
  const createOrder = async () => {
    if (!user) {
      alert('Войдите чтобы оформить заказ');
      return;
    }

    const order = {
      user_email: user.email,
      components: selected,
      total_price: total,
      status: 'pending',
      payment_status: 'pending'
    };

    try {
      const result = await db.orders.create(order);
      alert(`Заказ #${result.id.slice(0, 8)} создан! Перейдите в админ-панель для оплаты.`);
      setSelected({});
      setTotal(0);
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  // Авторизация
  const handleAuth = async () => {
    try {
      if (authMode === 'login') {
        await auth.signIn(authEmail, authPassword);
      } else {
        await auth.signUp(authEmail, authPassword);
      }
      loadData();
      alert(authMode === 'login' ? 'Вход выполнен' : 'Регистрация успешна');
      setAuthEmail('');
      setAuthPassword('');
    } catch (error: any) {
      alert('Ошибка: ' + error.message);
    }
  };

  const categories = [
    { id: 'cpu', name: 'Процессор', icon: <Cpu />, color: 'text-blue-400' },
    { id: 'gpu', name: 'Видеокарта', icon: <Gpu />, color: 'text-purple-400' },
    { id: 'ram', name: 'Оперативная память', icon: <MemoryStick />, color: 'text-green-400' },
    { id: 'ssd', name: 'SSD накопитель', icon: <HardDrive />, color: 'text-yellow-400' },
    { id: 'mb', name: 'Материнская плата', icon: <Monitor />, color: 'text-red-400' },
    { id: 'psu', name: 'Блок питания', icon: <Shield />, color: 'text-cyan-400' },
    { id: 'cooler', name: 'Охлаждение', icon: <Monitor />, color: 'text-pink-400' },
    { id: 'case', name: 'Корпус', icon: <Monitor />, color: 'text-orange-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Герой секция */}
      <section className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          <span className="bg-gradient-to-r from-green-400 via-yellow-400 to-green-400 bg-clip-text text-transparent animate-pulse">
            СБОРКА ПК ВОСТОК
          </span>
        </h1>
        <p className="text-xl text-gray-300 mb-8">Игровые компьютеры премиум-класса с гарантией 3 года</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <Feature icon={<Shield />} title="Гарантия 3 года" desc="Официальная гарантия" />
          <Feature icon={<Truck />} title="Доставка СДЭК" desc="Трекинг по всей России" />
          <Feature icon={<CreditCard />} title="Оплата картой" desc="Или переводом по СБП" />
          <Feature icon={<Monitor />} title="Только оригинал" desc="Комплектующие с гарантией" />
        </div>
      </section>

      {/* Авторизация */}
      <section id="auth" className="mb-12 bg-gray-900/50 rounded-2xl p-8 max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">{user ? `Привет, ${user.email}` : 'Вход / Регистрация'}</h2>
        
        {!user ? (
          <div>
            <div className="flex gap-4 mb-6">
              <button onClick={() => setAuthMode('login')} className={`flex-1 py-2 rounded-lg ${authMode === 'login' ? 'bg-green-900' : 'bg-gray-800'}`}>
                Вход
              </button>
              <button onClick={() => setAuthMode('register')} className={`flex-1 py-2 rounded-lg ${authMode === 'register' ? 'bg-green-900' : 'bg-gray-800'}`}>
                Регистрация
              </button>
            </div>
            
            <input type="email" placeholder="Email" value={authEmail} onChange={e => setAuthEmail(e.target.value)}
              className="w-full p-3 mb-4 bg-gray-800 rounded" />
            <input type="password" placeholder="Пароль" value={authPassword} onChange={e => setAuthPassword(e.target.value)}
              className="w-full p-3 mb-6 bg-gray-800 rounded" />
            
            <button onClick={handleAuth} className="w-full py-3 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded-lg">
              {authMode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </button>
            
            <button onClick={() => auth.signInWithGoogle()} className="w-full mt-4 py-3 bg-gray-800 rounded-lg">
              Войти через Google
            </button>
          </div>
        ) : (
          <div className="text-center">
            <button onClick={() => auth.signOut()} className="px-6 py-3 bg-red-900/30 text-red-400 rounded-lg">
              Выйти
            </button>
          </div>
        )}
      </section>

      {/* Конфигуратор */}
      <section id="builder" className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center text-green-400">Конфигуратор ПК</h2>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Левая часть - выбор компонентов */}
          <div className="lg:col-span-2">
            <div className="grid md:grid-cols-2 gap-6">
              {categories.map(cat => (
                <div key={cat.id} className="bg-gray-900/50 rounded-xl p-6 border border-gray-800">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg bg-gray-800 ${cat.color}`}>{cat.icon}</div>
                    <h3 className="text-xl font-semibold">{cat.name}</h3>
                  </div>
                  
                  <div className="space-y-3">
                    {productsByCategory[cat.id]?.map(product => (
                      <button key={product.id} onClick={() => selectComponent(cat.id, product)}
                        className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                          selected[cat.id]?.id === product.id 
                            ? 'border-green-500 bg-green-900/20' 
                            : 'border-gray-700 hover:border-gray-500'
                        }`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold">{product.name}</div>
                            <div className="text-sm text-gray-400">{product.brand}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-400">{product.price.toLocaleString()}₽</div>
                            {selected[cat.id]?.id === product.id && (
                              <div className="text-xs text-green-400">✓ Выбрано</div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Правая часть - итог */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-gray-900/50 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-2xl font-bold mb-6 text-green-400">Ваша сборка</h3>
              
              <div className="space-y-4 mb-8 max-h-80 overflow-y-auto">
                {Object.entries(selected).map(([cat, product]: [string, any]) => (
                  <div key={cat} className="bg-gray-800/50 p-4 rounded-lg">
                    <div className="text-sm text-gray-400">
                      {categories.find(c => c.id === cat)?.name}
                    </div>
                    <div className="font-semibold">{product.name}</div>
                    <div className="text-green-400 font-bold">{product.price.toLocaleString()}₽</div>
                  </div>
                ))}
                
                {Object.keys(selected).length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    Выберите компоненты для сборки
                  </div>
                )}
              </div>

              <div className="border-t border-gray-800 pt-6">
                <div className="flex justify-between text-2xl mb-6">
                  <span>Итого:</span>
                  <span className="font-bold text-green-400">{total.toLocaleString()}₽</span>
                </div>
                
                <button onClick={createOrder} disabled={!user || total === 0}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold text-lg rounded-xl disabled:opacity-50">
                  {user ? 'Оформить заказ' : 'Войдите для заказа'}
                </button>
                
                <div className="text-center text-gray-400 text-sm mt-4">
                  <p>✓ После заказа с вами свяжется менеджер</p>
                  <p>✓ Оплата картой или переводом по СБП</p>
                  <p>✓ Доставка СДЭК с трекингом</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Отзывы */}
      <section id="reviews" className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center text-yellow-400">Отзывы клиентов</h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          <ReviewCard author="Алексей" text="Собрали мощный ПК за 3 дня, всё работает идеально. Рекомендую!" rating={5} />
          <ReviewCard author="Мария" text="Отличный сервис, помогли с выбором компонентов. Цена/качество на высоте." rating={5} />
          <ReviewCard author="Дмитрий" text="Заказывал второй раз, оба компьютера работают без нареканий 2+ года." rating={5} />
        </div>
      </section>
    </div>
  );
}

function Feature({ icon, title, desc }: any) {
  return (
    <div className="text-center p-4">
      <div className="inline-block p-4 rounded-xl bg-gray-900/50 mb-4">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{desc}</p>
    </div>
  );
}

function ReviewCard({ author, text, rating }: any) {
  return (
    <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800">
      <div className="flex items-center gap-2 mb-4">
        {'★'.repeat(rating)}
        <span className="text-yellow-400">{rating}.0</span>
      </div>
      <p className="mb-4">{text}</p>
      <div className="text-gray-400">{author}</div>
    </div>
  );
}
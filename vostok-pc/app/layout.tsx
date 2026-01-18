// app/layout.tsx
'use client';
import './globals.css';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/supabase';
import { Home, Settings, Star, Package, User, LogOut, Menu, X } from 'lucide-react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data } = await auth.getSession();
    if (data.session?.user) {
      setUser(data.session.user);
      const adminStatus = await auth.isAdmin();
      setIsAdmin(adminStatus);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    setUser(null);
    setIsAdmin(false);
    window.location.href = '/';
  };

  const NavItem = ({ href, icon, children }: any) => (
    <Link href={href} onClick={() => setMenuOpen(false)} 
      className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-900 transition">
      {icon}
      <span>{children}</span>
    </Link>
  );

  return (
    <html lang="ru" className="dark">
      <body className="bg-black text-white min-h-screen">
        {/* Навигация */}
        <nav className="sticky top-0 z-50 bg-gray-950 border-b border-green-900/30">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Логотип */}
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-yellow-500 rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold text-xl">V</span>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-yellow-400 bg-clip-text text-transparent">
                  OSTOK PC
                </span>
              </Link>

              {/* Десктопное меню */}
              <div className="hidden md:flex items-center gap-6">
                <Link href="/" className="hover:text-green-400 transition">Главная</Link>
                <a href="#builder" className="hover:text-green-400 transition">Конфигуратор</a>
                <a href="#reviews" className="hover:text-green-400 transition">Отзывы</a>
                
                {isAdmin && (
                  <Link href="/admin" className="px-4 py-2 bg-green-900/30 text-green-400 rounded-lg hover:bg-green-900/50">
                    Админ-панель
                  </Link>
                )}

                {user ? (
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400">{user.email}</span>
                    <button onClick={handleLogout} className="px-4 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50">
                      Выйти
                    </button>
                  </div>
                ) : (
                  <Link href="#auth" className="px-6 py-2 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded-lg">
                    Войти
                  </Link>
                )}
              </div>

              {/* Мобильное меню */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            {/* Мобильное меню dropdown */}
            {menuOpen && (
              <div className="md:hidden mt-4 pb-4 border-t border-gray-800 pt-4">
                <div className="flex flex-col gap-2">
                  <NavItem href="/" icon={<Home size={20} />}>Главная</NavItem>
                  <a href="#builder" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-900">
                    <Settings size={20} /> Конфигуратор
                  </a>
                  <a href="#reviews" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-900">
                    <Star size={20} /> Отзывы
                  </a>
                  
                  {isAdmin && (
                    <NavItem href="/admin" icon={<Package size={20} />}>Админ-панель</NavItem>
                  )}

                  {user ? (
                    <>
                      <div className="px-4 py-3 text-gray-400">
                        <User size={20} className="inline mr-3" /> {user.email}
                      </div>
                      <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-900/30 text-red-400">
                        <LogOut size={20} /> Выйти
                      </button>
                    </>
                  ) : (
                    <a href="#auth" onClick={() => setMenuOpen(false)} className="px-4 py-3 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded-lg text-center">
                      Войти
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Основной контент */}
        <main>{children}</main>

        {/* Футер */}
        <footer className="bg-gray-950 border-t border-gray-800 mt-16 py-8">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-gray-400">VOSTOK PC © 2024 | Сборка игровых ПК премиум-класса</p>
            <p className="text-gray-500 text-sm mt-2">Гарантия 3 года | Только оригинальные комплектующие</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
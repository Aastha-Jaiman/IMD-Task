'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Radio,
  Upload,
  Images,
  ShieldCheck,
  Users,
  UserCircle,
  LogIn,
  UserPlus,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Sliders,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AUTH_EVENT,
  clearAuthSession,
  getStoredUser,
  getToken,
  getUserRole,
  hasPermission,
  updateStoredUser,
} from '@/utils/auth';
import { getUserProfile } from '@/services/authService';
import { useTheme } from '@/components/ThemeProvider';

const Navbar = () => {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState('');
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const savedCollapsed = localStorage.getItem('imd-sidebar-collapsed');
    if (savedCollapsed === 'true') setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('imd-sidebar-collapsed', String(next));
      return next;
    });
  };

  useEffect(() => {
    const syncAuth = () => {
      const token = getToken();
      setIsLoggedIn(!!token);
      setRole(token ? getUserRole() || '' : '');
      setUser(token ? getStoredUser() : null);
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener(AUTH_EVENT, syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener(AUTH_EVENT, syncAuth);
    };
  }, [pathname]);

  // Periodically sync live permissions from server when logged in
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    getUserProfile(token)
      .then((res) => {
        if (!cancelled && res?.user) {
          updateStoredUser(res.user);
        }
      })
      .catch((err) => {
        if (!cancelled && err?.response?.status === 401) {
          clearAuthSession();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems = [
    { href: '/', label: 'Live Warnings', icon: Radio, show: true },
    {
      href: '/dashboard',
      label: 'Upload Advisory',
      icon: Upload,
      show: isLoggedIn && hasPermission('canUpload'),
    },
    {
      href: '/imagedata',
      label: 'Media Gallery',
      icon: Images,
      show: isLoggedIn && hasPermission('canViewGallery'),
    },
    {
      href: '/categories',
      label: 'Categories',
      icon: Sliders,
      show: isLoggedIn && hasPermission('canManageCategories'),
    },
    {
      href: '/admin',
      label: 'Pending Approvals',
      icon: ShieldCheck,
      show: isLoggedIn && hasPermission('canApproveUsers'),
    },
    {
      href: '/userdata',
      label: 'User Directory',
      icon: Users,
      show: isLoggedIn && hasPermission('canManageUsers'),
    },
    { href: '/profile', label: 'My Profile', icon: UserCircle, show: isLoggedIn },
  ].filter((item) => item.show);

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  // 1) WITHOUT LOGIN: Classic single-column branding sidebar (desktop) + compact top branding bar (mobile)
  if (!isLoggedIn) {
    return (
      <>
        <aside
          className="hidden md:flex md:w-64 lg:w-72 shrink-0 h-full
                     bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl
                     border-r border-slate-200/80 dark:border-slate-800/80 shadow-sm
                     flex-col justify-around items-center px-5 py-6 text-center"
        >
          <Link href="/" className="flex justify-center items-center group">
            <img
              src="https://mausam.imd.gov.in/imd_latest/img/imd_logo_enamble.png"
              alt="IMD Logo"
              className="w-24 h-32 lg:w-28 lg:h-36 object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          <div className="text-center text-sm lg:text-base font-medium leading-snug space-y-1">
            <p className="text-sky-700 dark:text-sky-400">(भारत सरकार)</p>
            <p className="text-sky-700 dark:text-sky-400">(Government of India)</p>
            <p className="pt-2 text-sky-800 dark:text-slate-300 font-semibold">
              मौसम विज्ञान केन्द्र जयपुर
            </p>
            <p className="font-bold text-slate-900 dark:text-white">
              Meteorological Centre Jaipur
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <img
              src="https://static.pib.gov.in/WriteReadData/userfiles/image/image004N1ZY.png"
              alt="150 Years Badge"
              className="w-20 h-20 lg:w-24 lg:h-24 object-contain"
            />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold
                         bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300
                         hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              {theme === 'dark' ? (
                <Sun size={14} className="text-amber-400" />
              ) : (
                <Moon size={14} className="text-indigo-600" />
              )}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </aside>

        {/* Mobile Guest Top Header */}
        <header
          className="md:hidden shrink-0 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg
                     border-b border-slate-200/80 dark:border-slate-800/80 px-3 py-2 flex items-center justify-between gap-2 z-30"
        >
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="https://mausam.imd.gov.in/imd_latest/img/imd_logo_enamble.png"
              alt="IMD Logo"
              className="w-9 h-10 object-contain"
            />
          </Link>
          <div className="text-center leading-tight min-w-0 flex-1">
            <p className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 truncate">
              (भारत सरकार) • Government of India
            </p>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              Meteorological Centre Jaipur
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <img
              src="https://static.pib.gov.in/WriteReadData/userfiles/image/image004N1ZY.png"
              alt="150 Years Badge"
              className="w-8 h-8 object-contain"
            />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
            </button>
          </div>
        </header>
      </>
    );
  }

  // 2) LOGGED IN (Admin / User): CRM Collapsible Sidebar (Open = w-72, Closed = compact w-24 with stacked guest-style logos + icon rail)
  return (
    <>
      <aside
        className={`hidden md:flex shrink-0 h-full flex-col justify-between transition-all duration-300 ease-in-out
                   bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl
                   border-r border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-900/5 z-30 ${
                     collapsed ? 'w-24' : 'w-72'
                   }`}
      >
        {/* Top / Scrollable Section */}
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar p-3.5 gap-3.5">
          {/* Collapse / Expand Header */}
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            {!collapsed && (
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400 pl-1">
                IMD CRM Portal
              </span>
            )}
            <button
              type="button"
              onClick={toggleCollapsed}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-100 dark:hover:bg-sky-900/50 hover:text-sky-700 dark:hover:text-sky-300 transition"
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </div>

          {/* Brand Section: When collapsed, show stacked logos like guest view! */}
          {collapsed ? (
            <Link
              href="/"
              title="Meteorological Centre Jaipur"
              className="flex flex-col items-center gap-2 py-2 rounded-2xl bg-gradient-to-b from-sky-50 to-white dark:from-slate-800/80 dark:to-slate-900 border border-sky-100 dark:border-slate-800"
            >
              <img
                src="https://mausam.imd.gov.in/imd_latest/img/imd_logo_enamble.png"
                alt="IMD Logo"
                className="w-10 h-12 object-contain"
              />
              <img
                src="https://static.pib.gov.in/WriteReadData/userfiles/image/image004N1ZY.png"
                alt="150 Years Badge"
                className="w-8 h-8 object-contain opacity-90"
              />
            </Link>
          ) : (
            <Link
              href="/"
              className="group rounded-2xl p-3.5 bg-gradient-to-br from-sky-50 via-white to-blue-50
                         dark:from-slate-800/90 dark:via-slate-900 dark:to-sky-950/60
                         border border-sky-100 dark:border-slate-700/80 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between gap-2.5">
                <img
                  src="https://mausam.imd.gov.in/imd_latest/img/imd_logo_enamble.png"
                  alt="IMD Logo"
                  className="w-11 h-12 object-contain group-hover:scale-105 transition-transform"
                />
                <div className="flex-1 text-center leading-tight min-w-0">
                  <p className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 truncate">
                    (भारत सरकार) • Govt. of India
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate">
                    मौसम विज्ञान केन्द्र जयपुर
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                    IMD Jaipur
                  </p>
                </div>
                <img
                  src="https://static.pib.gov.in/WriteReadData/userfiles/image/image004N1ZY.png"
                  alt="150 Years Badge"
                  className="w-9 h-9 object-contain opacity-90"
                />
              </div>
            </Link>
          )}

          {/* User Session Chip */}
          {!collapsed ? (
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {(user?.name?.[0] || role?.[0] || 'U').toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {user?.name || 'Authenticated User'}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {role || 'user'}
                </span>
              </div>
            </div>
          ) : (
            <div
              title={`${user?.name || 'User'} (${role || 'user'})`}
              className="mx-auto w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm"
            >
              {(user?.name?.[0] || role?.[0] || 'U').toUpperCase()}
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1" aria-label="Primary Navigation">
            {!collapsed && (
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Workspace
              </p>
            )}
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center ${
                    collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                  } rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/25'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    size={18}
                    className={
                      active ? 'text-white shrink-0' : 'text-sky-600 dark:text-sky-400 shrink-0'
                    }
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-3.5 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2'
            } rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition`}
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? (
                <Sun size={17} className="text-amber-400" />
              ) : (
                <Moon size={17} className="text-indigo-600" />
              )}
              {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
            </span>
          </button>

          <Link
            href="/logout"
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center justify-center ${
              collapsed ? 'px-2 py-2.5' : 'gap-2 px-3 py-2'
            } rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200/70 dark:border-rose-800/50 transition`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Logout</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Sticky Header for Logged-in Users */}
      <header
        className="md:hidden shrink-0 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg
                   border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm z-40"
      >
        <div className="flex items-center justify-between px-3.5 py-2">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <img
              src="https://mausam.imd.gov.in/imd_latest/img/imd_logo_enamble.png"
              alt="IMD Logo"
              className="w-8 h-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 truncate">
                भारत सरकार • IMD Jaipur
              </p>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                Meteorological Centre Jaipur
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              <div className="p-3.5 space-y-1.5 max-h-[65dvh] overflow-y-auto">
                <div className="flex items-center gap-2.5 px-3 py-2 mb-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  <div className="w-8 h-8 rounded-full bg-sky-600 text-white flex items-center justify-center font-bold text-xs">
                    {(user?.name?.[0] || role?.[0] || 'U').toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{user?.name || 'User'}</p>
                    <p className="text-[10px] uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold">
                      {role || 'user'}
                    </p>
                  </div>
                </div>

                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold ${
                        active
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <Link
                    href="/logout"
                    className="flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Navbar;

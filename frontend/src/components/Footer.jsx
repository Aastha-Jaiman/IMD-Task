'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Radio,
  Upload,
  ShieldCheck,
  Images,
  Users,
  LogIn,
  UserPlus,
  UserCircle,
  Sliders,
} from 'lucide-react';
import { AUTH_EVENT, getToken, hasPermission } from '@/utils/auth';

const Footer = () => {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(!!getToken());
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener(AUTH_EVENT, syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener(AUTH_EVENT, syncAuth);
    };
  }, [pathname]);

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const mobileLinks = !isLoggedIn
    ? [
        { href: '/', label: 'Live', icon: Radio },
        { href: '/login', label: 'Login', icon: LogIn },
        { href: '/signup', label: 'Signup', icon: UserPlus },
      ]
    : [
        { href: '/', label: 'Live', icon: Radio, show: true },
        { href: '/dashboard', label: 'Upload', icon: Upload, show: hasPermission('canUpload') },
        { href: '/imagedata', label: 'Gallery', icon: Images, show: hasPermission('canViewGallery') },
        {
          href: '/categories',
          label: 'Categories',
          icon: Sliders,
          show: hasPermission('canManageCategories'),
        },
        {
          href: '/admin',
          label: 'Admin',
          icon: ShieldCheck,
          show: hasPermission('canApproveUsers'),
        },
        {
          href: '/userdata',
          label: 'Users',
          icon: Users,
          show: hasPermission('canManageUsers'),
        },
        { href: '/profile', label: 'Profile', icon: UserCircle, show: true },
      ]
        .filter((l) => l.show)
        .slice(0, 5);

  return (
    <>
      {/* Mobile Bottom Dock (always fits in layout flex column without overlapping) */}
      <footer className="md:hidden shrink-0 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 shadow-lg z-30">
        <nav className="flex items-center justify-around px-1 py-1.5">
          {mobileLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-semibold transition ${
                  active
                    ? 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </footer>

      {/* Desktop Footer Bar: For guests shows Login/Signup cleanly; for logged-in shows status strip */}
      <footer className="hidden md:flex shrink-0 items-center justify-between px-5 py-2.5 border-t border-slate-200/70 dark:border-slate-800/70 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md text-xs text-slate-600 dark:text-slate-400">
        <p className="truncate">
          Meteorological Centre Jaipur • India Meteorological Department
        </p>
        {!isLoggedIn ? (
          <div className="flex items-center gap-2.5 font-semibold">
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition"
            >
              <LogIn size={14} />
              <span>Login</span>
            </Link>
            <Link
              href="/signup"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <UserPlus size={14} />
              <span>Signup</span>
            </Link>
          </div>
        ) : (
          <p className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            24h Auto-Expiring Weather Feed
          </p>
        )}
      </footer>
    </>
  );
};

export default Footer;

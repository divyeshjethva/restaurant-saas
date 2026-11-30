'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  UtensilsCrossed,
  MapPin,
  Sparkles,
  UserPlus,
  LogIn,
  User,
  Menu,
  X,
  Building2,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('orderqr_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  // Close mobile menu on page change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('orderqr_token');
    localStorage.removeItem('orderqr_user');
    setUser(null);
    setMobileMenuOpen(false);
    window.location.href = '/';
  };

  // Do not render public website navbar on dashboard pages
  if (pathname?.startsWith('/owner') || pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform shrink-0">
            <UtensilsCrossed className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Order<span className="text-orange-600">QR</span>
              </span>
              <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-orange-700">
                SaaS
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 hidden xs:flex items-center gap-1">
              <MapPin className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-orange-500" /> Multi-City Digital Menus
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-100"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Explore Menus
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/owner/dashboard"
                className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-orange-500 transition-colors"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Hotel Dashboard</span>
              </Link>
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800">
                <User className="h-3.5 w-3.5 text-orange-600" />
                <span className="max-w-[120px] truncate">{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth?mode=login"
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <LogIn className="h-3.5 w-3.5 text-slate-500" />
                <span>Login</span>
              </Link>
              <Link
                href="/auth?mode=register"
                className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-500 active:scale-95 transition-all"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register Hotel</span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Action & Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          {!user && (
            <Link
              href="/auth?mode=register"
              className="flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm hover:bg-orange-500 active:scale-95"
            >
              <UserPlus className="h-3 w-3" />
              <span>Register</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition-all"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-slate-800" />
            ) : (
              <Menu className="h-5 w-5 text-slate-800" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white/98 backdrop-blur-lg px-4 pt-3 pb-6 shadow-xl animate-fadeIn space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-orange-600" />
              <span>Explore Menus & Cities</span>
            </div>
          </Link>

          {user ? (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <Link
                href="/owner/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <Building2 className="h-4 w-4" />
                <span>Open Hotel Dashboard</span>
              </Link>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800">
                <User className="h-4 w-4 text-orange-600" />
                <div className="overflow-hidden">
                  <p className="font-bold truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <Link
                href="/auth?mode=login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Login</span>
              </Link>
              <Link
                href="/auth?mode=register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-500"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Register Hotel</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  UtensilsCrossed,
  MapPin,
  Mail,
  ShieldCheck,
  Sparkles,
  QrCode,
  Building2,
  ChevronRight,
} from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();

  // Do not render public footer on dashboard pages
  if (pathname?.startsWith('/owner') || pathname?.startsWith('/admin')) {
    return null;
  }

  const cities = [
    { name: 'Ahmedabad', slug: 'ahmedabad' },
    { name: 'Pune', slug: 'pune' },
    { name: 'Delhi', slug: 'delhi' },
    { name: 'Bangalore', slug: 'bangalore' },
    { name: 'Rajkot', slug: 'rajkot' },
    { name: 'Surat', slug: 'surat' },
  ];

  return (
    <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800 overflow-x-hidden">
      {/* Upper Footer: Brand and Columns */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Col 1: Brand & About */}
          <div className="sm:col-span-2 space-y-3 sm:space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white shadow-md shadow-orange-500/20">
                <UtensilsCrossed className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Order<span className="text-orange-500">QR</span>
                </span>
                <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-orange-400 border border-orange-500/30">
                  SaaS
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              The modern digital menu directory and table QR platform for premier restaurants, hotels, and cafes. Explore authentic multi-city cuisines, chef specials, and curated dietary selections.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] sm:text-xs text-slate-400">
              <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-700/60">
                <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400" />
                <span>Verified Partner Hotels</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-700/60">
                <QrCode className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-400" />
                <span>Smart QR Powered</span>
              </div>
            </div>
          </div>

          {/* Col 2: Supported Cities */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-orange-500" /> Supported Cities
            </h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs">
              {cities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/?city=${city.slug}`}
                    className="hover:text-orange-400 transition-colors flex items-center gap-1 py-0.5"
                  >
                    <ChevronRight className="h-3 w-3 text-slate-600" />
                    <span>Hotels in {city.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: For Restaurants */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-amber-500" /> Restaurant Owners
            </h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs">
              <li>
                <Link
                  href="/auth?mode=register"
                  className="hover:text-orange-400 transition-colors flex items-center gap-1 py-0.5"
                >
                  <ChevronRight className="h-3 w-3 text-slate-600" />
                  <span>Register Your Hotel</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/auth?mode=login"
                  className="hover:text-orange-400 transition-colors flex items-center gap-1 py-0.5"
                >
                  <ChevronRight className="h-3 w-3 text-slate-600" />
                  <span>Owner Dashboard Login</span>
                </Link>
              </li>
              <li>
                <span className="text-slate-500 flex items-center gap-1 py-0.5">
                  <ChevronRight className="h-3 w-3 text-slate-700" />
                  <span>Subscription Plans (₹149/mo)</span>
                </span>
              </li>
              <li>
                <span className="text-slate-500 flex items-center gap-1 py-0.5">
                  <ChevronRight className="h-3 w-3 text-slate-700" />
                  <span>QR Table Standees</span>
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform & Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-orange-400" /> Features
            </h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs">
              <li>
                <span className="text-slate-400">Digital Interactive Menu</span>
              </li>
              <li>
                <span className="text-slate-400">Chef Specials & Diet Filter</span>
              </li>
              <li>
                <span className="text-slate-400">Addons & Customizations</span>
              </li>
              <li>
                <span className="text-slate-400">Multi-City SaaS Network</span>
              </li>
              <li className="pt-2 text-slate-400 flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-orange-400" /> support@orderqr.com
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Lower Footer: Copyright & Legal */}
      <div className="border-t border-slate-800 bg-slate-950/70 py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 text-center sm:text-left">
          <p>© {new Date().getFullYear()} OrderQR SaaS Platform. All rights reserved.</p>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Partner Agreement</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

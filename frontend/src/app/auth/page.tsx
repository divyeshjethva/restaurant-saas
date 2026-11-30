'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { loginUser, registerUser, fetchCities } from '../../lib/api';
import {
  UtensilsCrossed,
  Building2,
  Mail,
  Lock,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  MapPin,
  ChefHat,
} from 'lucide-react';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<'RESTAURANT_OWNER' | 'CUSTOMER'>('RESTAURANT_OWNER');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [cityName, setCityName] = useState('Ahmedabad');
  const [cuisineTypes, setCuisineTypes] = useState('Multi-Cuisine, North Indian');

  // Cities list
  const [cities, setCities] = useState<any[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    async function loadCities() {
      try {
        const list = await fetchCities();
        setCities(list);
      } catch {
        setCities([
          { name: 'Ahmedabad' },
          { name: 'Pune' },
          { name: 'Delhi' },
          { name: 'Bangalore' },
          { name: 'Rajkot' },
          { name: 'Surat' },
        ]);
      }
    }
    loadCities();
  }, []);

  useEffect(() => {
    const urlMode = searchParams.get('mode');
    if (urlMode === 'register' || urlMode === 'login') {
      setMode(urlMode);
    }
  }, [searchParams]);

  // Demo account shortcut
  const handleUseDemo = async () => {
    setEmail('owner@grandthakar.com');
    setPassword('Password123!');
    setErrorMessage('');
    try {
      setIsLoading(true);
      const res = await loginUser({ email: 'owner@grandthakar.com', password: 'Password123!' });
      localStorage.setItem('orderqr_token', res.token);
      localStorage.setItem('orderqr_user', JSON.stringify(res.user));
      setSuccessMessage('Logged in as Grand Thakar Hotel Owner! Redirecting to dashboard...');
      setTimeout(() => {
        router.push('/owner/dashboard');
      }, 700);
    } catch (err: any) {
      setErrorMessage(err.message || 'Demo login failed');
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (mode === 'register') {
      if (!name.trim()) {
        setErrorMessage('Full name is required');
        return;
      }
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match');
        return;
      }
      if (role === 'RESTAURANT_OWNER' && !restaurantName.trim()) {
        setErrorMessage('Restaurant or Hotel name is required');
        return;
      }
    }

    try {
      setIsLoading(true);

      if (mode === 'login') {
        const res = await loginUser({ email: email.trim(), password });
        localStorage.setItem('orderqr_token', res.token);
        localStorage.setItem('orderqr_user', JSON.stringify(res.user));
        setSuccessMessage('Logged in successfully! Redirecting to hotel dashboard...');
        setTimeout(() => {
          if (res.user.role === 'RESTAURANT_OWNER' || res.user.role === 'SUPER_ADMIN') {
            router.push('/owner/dashboard');
          } else {
            router.push('/');
          }
        }, 800);
      } else {
        const res = await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
          role,
          restaurantName: role === 'RESTAURANT_OWNER' ? restaurantName.trim() : undefined,
          cityName: role === 'RESTAURANT_OWNER' ? cityName : undefined,
          cuisineTypes: role === 'RESTAURANT_OWNER' ? cuisineTypes : undefined,
        });

        localStorage.setItem('orderqr_token', res.token);
        localStorage.setItem('orderqr_user', JSON.stringify(res.user));
        setSuccessMessage('Hotel registered successfully! Redirecting to complete your hotel profile & verification...');
        setTimeout(() => {
          router.push('/owner/profile?onboarding=true');
        }, 1000);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during authentication');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-8 sm:py-12 px-3 sm:px-6 lg:px-8 bg-slate-50 w-full">
      <div className="w-full max-w-lg space-y-4 sm:space-y-6">
        {/* Header Logo */}
        <div className="text-center space-y-1.5 sm:space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-transform">
              <UtensilsCrossed className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              Order<span className="text-orange-600">QR</span>
            </span>
          </Link>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {mode === 'login' ? 'Hotel Owner Sign In' : 'Register Your Hotel & Restaurant'}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 max-w-sm mx-auto">
            {mode === 'login'
              ? 'Access your restaurant dashboard, digital menu, QR tables and settings'
              : 'Launch your digital menu, generate table QR standees and manage your hotel'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex rounded-2xl bg-slate-200/80 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hotel Owner Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Register New Hotel
          </button>
        </div>

        {/* Form Container */}
        <div className="rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-8 shadow-xl border border-slate-200/80">
          <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
            {/* If Register: Owner and Hotel details */}
            {mode === 'register' && (
              <>
                {/* Account Type */}
                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('RESTAURANT_OWNER')}
                      className={`flex items-center justify-center gap-1.5 p-2 sm:p-2.5 rounded-xl border text-[11px] sm:text-xs font-bold transition-all ${
                        role === 'RESTAURANT_OWNER'
                          ? 'border-orange-500 bg-orange-50 text-orange-950 ring-2 ring-orange-400'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-600" />
                      <span>Hotel / Cafe Owner</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('CUSTOMER')}
                      className={`flex items-center justify-center gap-1.5 p-2 sm:p-2.5 rounded-xl border text-[11px] sm:text-xs font-bold transition-all ${
                        role === 'CUSTOMER'
                          ? 'border-orange-500 bg-orange-50 text-orange-950 ring-2 ring-orange-400'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-600" />
                      <span>Food Lover / Diner</span>
                    </button>
                  </div>
                </div>

                {/* Owner Name */}
                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1">
                    Owner Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="e.g. Ramesh Patel"
                      className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 pl-9 sm:pl-10 pr-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Hotel Information (if owner) */}
                {role === 'RESTAURANT_OWNER' && (
                  <>
                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1">
                        Hotel / Restaurant Name *
                      </label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          value={restaurantName}
                          onChange={(e) => setRestaurantName(e.target.value)}
                          required
                          placeholder="e.g. Royal Heritage Dining"
                          className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 pl-9 sm:pl-10 pr-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* City Dropdown */}
                      <div>
                        <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-orange-600" /> City Location *
                        </label>
                        <select
                          value={cityName}
                          onChange={(e) => setCityName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 px-3 text-xs sm:text-sm font-medium bg-white focus:border-orange-500 focus:outline-none"
                        >
                          {cities.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Cuisines */}
                      <div>
                        <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <ChefHat className="h-3 w-3 text-amber-600" /> Primary Cuisines
                        </label>
                        <input
                          type="text"
                          value={cuisineTypes}
                          onChange={(e) => setCuisineTypes(e.target.value)}
                          placeholder="e.g. Gujarati, North Indian, Cafe"
                          className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 px-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1">
                Owner Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="owner@hotel.com"
                  className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 pl-9 sm:pl-10 pr-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Phone (for register) */}
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1">
                  Contact Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 pl-9 sm:pl-10 pr-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 pl-9 sm:pl-10 pr-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Confirm Password (for register) */}
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 py-2 sm:py-2.5 pl-9 sm:pl-10 pr-3 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Error & Success Messages */}
            {errorMessage && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 p-2.5 sm:p-3 text-xs font-semibold text-red-600 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-2.5 sm:p-3 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-orange-500/25 hover:bg-orange-500 active:scale-98 disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <span>Please wait...</span>
              ) : mode === 'login' ? (
                <>
                  <span>Sign In to Hotel Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  <span>Register Hotel & Open Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* 1-Click Demo Shortcut */}
            {mode === 'login' && (
              <div className="pt-2 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={handleUseDemo}
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50/70 py-2 px-3 text-xs font-bold text-orange-700 hover:bg-orange-100 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-orange-600" />
                  <span>1-Click Sign In: Grand Thakar Hotel Owner (Demo)</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Security badge footer */}
        <div className="text-center flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Encrypted Restaurant Owner Session</span>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}

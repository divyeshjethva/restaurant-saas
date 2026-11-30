'use client';

import React, { useEffect, useState } from 'react';
import { City, Restaurant } from '../types';
import { fetchCities, fetchRestaurants } from '../lib/api';
import CitySelector from '../components/CitySelector';
import HotelCard from '../components/HotelCard';
import {
  UtensilsCrossed,
  Search,
  Sparkles,
  Building2,
  QrCode,
  Smartphone,
} from 'lucide-react';

export default function HomePage() {
  const [cities, setCities] = useState<City[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load cities
  useEffect(() => {
    async function loadCities() {
      try {
        const cityList = await fetchCities();
        setCities(cityList);
      } catch (err: any) {
        console.error('Failed to load cities:', err);
      }
    }
    loadCities();
  }, []);

  // Load restaurants based on selectedCity and searchQuery
  useEffect(() => {
    async function loadRestaurants() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchRestaurants(
          selectedCity || undefined,
          searchQuery || undefined
        );
        setRestaurants(data);
      } catch (err: any) {
        setError('Failed to load restaurants. Please check if the backend is running.');
      } finally {
        setIsLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadRestaurants();
    }, 250);

    return () => clearTimeout(timer);
  }, [selectedCity, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-16 sm:pb-20 w-full overflow-x-hidden">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-500 via-amber-500 to-amber-600 text-white pt-8 pb-12 sm:pt-14 sm:pb-16 px-4 sm:px-6 lg:px-8 shadow-inner">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative mx-auto max-w-5xl text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/20 px-3 py-1 text-[11px] sm:text-xs font-semibold backdrop-blur border border-white/20">
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-200" />
            <span>Digital Menu & Hotel Directory SaaS</span>
          </div>

          <h1 className="text-2xl xs:text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm leading-tight px-2">
            Discover Registered Hotels & Cafes
          </h1>

          <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base text-orange-100 font-medium px-2 leading-relaxed">
            Browse authentic menus, explore Chef's Specials, Diet & Wellness meals, and preview customization options across top cities.
          </p>

          {/* Quick Search Input */}
          <div className="mx-auto max-w-xl pt-2 px-1">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 sm:left-4 h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hotel name, cuisine or city..."
                className="w-full rounded-2xl bg-white py-3 sm:py-3.5 pl-10 sm:pl-11 pr-4 text-xs sm:text-sm font-semibold text-slate-800 shadow-xl placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-orange-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 -mt-5 sm:-mt-6">
        {/* City Filter Card */}
        <div className="rounded-2xl bg-white p-3.5 sm:p-6 shadow-md border border-slate-200/80 mb-6 sm:mb-8">
          <CitySelector
            cities={cities}
            selectedCity={selectedCity}
            onSelectCity={(slug) => setSelectedCity(slug)}
          />
        </div>

        {/* Restaurants Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-4 sm:mb-6 px-1">
          <div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 flex items-center gap-1.5 sm:gap-2">
              <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-orange-600 shrink-0" />
              <span>
                {selectedCity
                  ? `Hotels in ${cities.find((c) => c.slug === selectedCity)?.name || selectedCity}`
                  : 'All Registered Hotels & Restaurants'}
              </span>
            </h2>
            <p className="text-[11px] sm:text-xs md:text-sm text-slate-500 mt-0.5">
              Showing {restaurants.length} partner hotels with interactive digital menus
            </p>
          </div>
        </div>

        {/* Hotels Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl bg-white border border-slate-200 h-72 sm:h-80 p-4 space-y-4"
              >
                <div className="h-40 sm:h-44 bg-slate-200 rounded-xl" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-red-50 p-6 text-center border border-red-200">
            <p className="text-sm font-bold text-red-600">{error}</p>
            <p className="text-xs text-red-500 mt-1">
              Please ensure backend server is started at port 5000.
            </p>
          </div>
        ) : restaurants.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 sm:p-12 text-center border border-dashed border-slate-300">
            <UtensilsCrossed className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-slate-300 mb-3" />
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              No hotels found for selected criteria
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Try selecting another city like Ahmedabad, Pune, Delhi, Bangalore, Rajkot, or Surat.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {restaurants.map((restaurant) => (
              <HotelCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}

        {/* Feature Highlights Section */}
        <section className="mt-12 sm:mt-16 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 sm:p-10 md:p-12 text-white shadow-xl">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-orange-400">
              Smart QR Menu Technology
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold mt-1">
              Interactive Digital Dining Directories
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="rounded-2xl bg-white/5 p-5 sm:p-6 border border-white/10 backdrop-blur">
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400 mb-3 sm:mb-4">
                <QrCode className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold mb-1">Instant QR Code Access</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Scan table QR standees seamlessly using any smartphone camera without app installation.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 p-5 sm:p-6 border border-white/10 backdrop-blur">
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 mb-3 sm:mb-4">
                <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold mb-1">Chef Specials & Healthy Diet</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Effortlessly filter signature delicacies, low-calorie nutrition-focused meals, pure vegetarian, and non-veg options.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 p-5 sm:p-6 border border-white/10 backdrop-blur">
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 mb-3 sm:mb-4">
                <Smartphone className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold mb-1">Custom Addons & Portions</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Transparently view ingredient customizations, portion sizing, and chef recommendations.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

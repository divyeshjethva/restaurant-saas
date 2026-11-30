'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Restaurant, MenuItem, MenuCategory } from '../../../types';
import { fetchRestaurantMenu } from '../../../lib/api';
import ItemCustomizerModal from '../../../components/ItemCustomizerModal';
import MenuSearchBar from '../../../components/MenuSearchBar';
import {
  MapPin,
  Star,
  Sparkles,
  Salad,
  Search,
  Eye,
  UtensilsCrossed,
  Info,
  ArrowLeft,
} from 'lucide-react';

export default function HotelMenuPage({
  params,
}: {
  params: { slug: string };
}) {
  const slug = params.slug;
  const searchParams = useSearchParams();
  const tableParam = searchParams.get('table');

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'special' | 'diet' | 'veg' | 'non-veg'
  >('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal customizer preview state
  const [selectedItemForCustomize, setSelectedItemForCustomize] =
    useState<MenuItem | null>(null);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Fetch hotel details and menu
  useEffect(() => {
    async function loadMenu() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchRestaurantMenu(
          slug,
          activeFilter,
          selectedCategory === 'all' ? undefined : selectedCategory,
          searchQuery || undefined
        );
        setRestaurant(data);
        if (data && data.categories) {
          setCategories(data.categories);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load restaurant menu');
      } finally {
        setIsLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadMenu();
    }, 200);

    return () => clearTimeout(timer);
  }, [slug, activeFilter, selectedCategory, searchQuery]);

  const handleOpenCustomize = (item: MenuItem) => {
    setSelectedItemForCustomize(item);
    setIsCustomizerOpen(true);
  };

  if (isLoading && !restaurant) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-xs sm:text-sm font-semibold text-slate-600">Loading digital menu...</p>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg border border-red-200">
          <p className="text-sm sm:text-base font-bold text-red-600">{error || 'Restaurant not found'}</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
          >
            Back to Hotels List
          </Link>
        </div>
      </div>
    );
  }

  // Flatten items from categories
  const allItems: MenuItem[] = restaurant.categories
    ? (restaurant.categories.flatMap((cat: any) => cat.items || []) as MenuItem[])
    : (restaurant.items || []);

  const specialCount = allItems.filter((i) => i.isSpecial).length;
  const dietCount = allItems.filter((i) => i.isDiet).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 w-full overflow-x-hidden">
      {/* Hotel Banner Header */}
      <div className="relative h-56 sm:h-72 md:h-80 w-full bg-slate-900 overflow-hidden">
        <img
          src={
            restaurant.coverImage ||
            'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80'
          }
          alt={restaurant.name}
          className="h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {/* Back Link */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-8 z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-white hover:bg-black/70 transition-colors"
          >
            <ArrowLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Back to Hotels
          </Link>
        </div>

        {/* Hotel Info Overlay */}
        <div className="absolute bottom-4 left-3 right-3 sm:bottom-6 sm:left-8 sm:right-8 max-w-7xl mx-auto text-white">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 flex-wrap">
                <span className="flex items-center gap-1 rounded-full bg-white/20 backdrop-blur px-2.5 py-0.5 text-[10px] sm:text-xs font-bold text-white">
                  <MapPin className="h-3 w-3 text-orange-400" />
                  {restaurant.cityName}
                </span>

                {restaurant.rating && (
                  <span className="flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-white shadow">
                    <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-white" />
                    {restaurant.rating.toFixed(1)}
                  </span>
                )}

                {tableParam && (
                  <span className="rounded-full bg-orange-600 px-2.5 py-0.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-white">
                    Table: {tableParam}
                  </span>
                )}
              </div>

              <h1 className="text-xl xs:text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {restaurant.name}
              </h1>

              {restaurant.tagline && (
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-xl line-clamp-1">
                  {restaurant.tagline}
                </p>
              )}

              {restaurant.address && (
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 flex items-center gap-1 line-clamp-1">
                  <Info className="h-3 w-3 text-slate-400 shrink-0" /> {restaurant.address}
                </p>
              )}
            </div>

            {/* Quick Stats Badges */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="rounded-xl bg-white/10 backdrop-blur px-2.5 sm:px-3 py-1.5 sm:py-2 text-center border border-white/10">
                <span className="block text-sm sm:text-base font-black text-amber-300">
                  {specialCount}
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-300 uppercase font-semibold">
                  Chef Specials
                </span>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur px-2.5 sm:px-3 py-1.5 sm:py-2 text-center border border-white/10">
                <span className="block text-sm sm:text-base font-black text-emerald-300">
                  {dietCount}
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-300 uppercase font-semibold">
                  Diet & Healthy
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Menu Filters & Search Bar */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm py-2.5 sm:py-3 px-3 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-2.5">
          {/* Top row: Filters and In-menu search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
            {/* Filter Buttons: All, Special, Diet, Veg, Non-Veg */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                  activeFilter === 'all'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Dishes
              </button>

              {/* Special Food Filter Button */}
              <button
                type="button"
                onClick={() => setActiveFilter('special')}
                className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                  activeFilter === 'special'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20 ring-2 ring-amber-500'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                <Sparkles className="h-3 w-3 text-amber-600 shrink-0" />
                <span>Chef's Special</span>
              </button>

              {/* Diet Food Filter Button */}
              <button
                type="button"
                onClick={() => setActiveFilter('diet')}
                className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                  activeFilter === 'diet'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 ring-2 ring-emerald-600'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <Salad className="h-3 w-3 text-emerald-600 shrink-0" />
                <span>Diet & Wellness</span>
              </button>

              {/* Pure Veg */}
              <button
                type="button"
                onClick={() => setActiveFilter('veg')}
                className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                  activeFilter === 'veg'
                    ? 'bg-green-700 text-white shadow-sm'
                    : 'bg-green-50 text-green-800 border border-green-200 hover:bg-green-100'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-green-600 shrink-0" />
                <span>Veg</span>
              </button>

              {/* Non-Veg */}
              <button
                type="button"
                onClick={() => setActiveFilter('non-veg')}
                className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                  activeFilter === 'non-veg'
                    ? 'bg-red-700 text-white shadow-sm'
                    : 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-red-600 shrink-0" />
                <span>Non-Veg</span>
              </button>
            </div>

            {/* In-Menu Search Input with Live Suggestions */}
            <MenuSearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              allItems={allItems}
              categories={categories}
              onSelectItem={(item) => handleOpenCustomize(item)}
            />
          </div>

          {/* Category Pills */}
          {categories.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-0.5 scrollbar-none scroll-smooth">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-lg whitespace-nowrap transition-colors shrink-0 ${
                  selectedCategory === 'all'
                    ? 'bg-orange-100 text-orange-800 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-lg whitespace-nowrap transition-colors shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-orange-100 text-orange-800 font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="mx-auto max-w-7xl px-3 sm:px-8 mt-5 sm:mt-6">
        {allItems.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 sm:p-12 text-center border border-dashed border-slate-300">
            <UtensilsCrossed className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-slate-300 mb-3" />
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              No dishes found matching your filter
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Try switching back to "All Dishes" or clear the search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {allItems.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-orange-200 transition-all p-3.5 sm:p-4"
              >
                <div className="flex gap-3 sm:gap-4 items-start">
                  {/* Left Info Column */}
                  <div className="flex-1 min-w-0 space-y-1">
                    {/* Tags row */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center justify-center h-3.5 w-3.5 sm:h-4 sm:w-4 border-2 rounded shrink-0 ${
                          item.isVeg
                            ? 'border-emerald-600 bg-white'
                            : 'border-red-600 bg-white'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
                            item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                          }`}
                        />
                      </span>

                      {item.isSpecial && (
                        <span className="flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-amber-700 border border-amber-200">
                          <Sparkles className="h-2 w-2 sm:h-2.5 sm:w-2.5 text-amber-500" /> Special
                        </span>
                      )}

                      {item.isDiet && (
                        <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-700 border border-emerald-200">
                          <Salad className="h-2 w-2 sm:h-2.5 sm:w-2.5 text-emerald-600" /> Diet
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors truncate">
                      {item.name}
                    </h3>

                    <div className="flex items-baseline gap-2">
                      <span className="text-sm sm:text-base font-black text-slate-900">
                        ₹{item.price}
                      </span>
                      {item.calories && (
                        <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                          {item.calories} kcal
                        </span>
                      )}
                    </div>

                    {item.description && (
                      <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Right Image & View Details Button */}
                  <div className="relative flex flex-col items-center shrink-0 w-24 sm:w-28">
                    <div className="h-20 w-24 sm:h-24 sm:w-28 rounded-xl overflow-hidden bg-slate-100">
                      <img
                        src={
                          item.image ||
                          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'
                        }
                        alt={item.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* View Details Button (View-Only Mode) */}
                    <button
                      type="button"
                      onClick={() => handleOpenCustomize(item)}
                      className="absolute -bottom-2 flex items-center gap-1 rounded-lg bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-bold text-slate-700 shadow-md border border-slate-200 hover:border-orange-300 hover:text-orange-600 transition-all active:scale-95"
                    >
                      <Eye className="h-3 w-3 text-orange-600" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>

                {/* Extras Available Note */}
                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500">
                  {item.addons && item.addons.length > 0 ? (
                    <span className="flex items-center gap-1 text-amber-700 font-medium truncate">
                      <Sparkles className="h-2.5 w-2.5 text-amber-500 shrink-0" /> {item.addons.length} Extras available
                    </span>
                  ) : (
                    <span>Chef Recipe</span>
                  )}

                  {item.variants && item.variants.length > 1 && (
                    <span className="text-slate-400 shrink-0">Sizes</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Item Customizer Modal (View-Only Mode) */}
      <ItemCustomizerModal
        item={selectedItemForCustomize}
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
}

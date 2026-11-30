'use client';

import React from 'react';
import Link from 'next/link';
import { Restaurant } from '../types';
import { Star, MapPin, Sparkles, Salad, ArrowRight } from 'lucide-react';

interface HotelCardProps {
  restaurant: Restaurant;
}

export default function HotelCard({ restaurant }: HotelCardProps) {
  return (
    <Link
      href={`/hotel/${restaurant.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-orange-200 w-full"
    >
      {/* Cover Image Container */}
      <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={
            restaurant.coverImage ||
            'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'
          }
          alt={restaurant.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/20 to-transparent" />

        {/* City Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-slate-800 shadow backdrop-blur">
          <MapPin className="h-3 w-3 text-orange-600 shrink-0" />
          <span>{restaurant.cityName}</span>
        </div>

        {/* Rating Badge */}
        {restaurant.rating && (
          <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-white shadow">
            <Star className="h-3 w-3 fill-white shrink-0" />
            <span>{restaurant.rating.toFixed(1)}</span>
          </div>
        )}

        {/* Hotel Name & Tagline Overlay */}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <h3 className="text-base sm:text-lg font-bold leading-tight drop-shadow-sm group-hover:text-orange-300 transition-colors">
            {restaurant.name}
          </h3>
          {restaurant.tagline && (
            <p className="text-[11px] sm:text-xs text-slate-200 line-clamp-1 mt-0.5">
              {restaurant.tagline}
            </p>
          )}
        </div>
      </div>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4 justify-between gap-3">
        <div>
          {/* Cuisines */}
          {restaurant.cuisines && (
            <p className="text-xs font-medium text-slate-500 mb-1.5 line-clamp-1">
              {restaurant.cuisines}
            </p>
          )}

          {/* Description */}
          {restaurant.description && (
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {restaurant.description}
            </p>
          )}
        </div>

        {/* Badges for Special & Diet Food */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-amber-700 border border-amber-200">
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-500 shrink-0" /> Special Menu
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-700 border border-emerald-200">
              <Salad className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-emerald-600 shrink-0" /> Diet Bites
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-orange-600 group-hover:translate-x-1 transition-transform shrink-0">
            <span>View Menu</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}

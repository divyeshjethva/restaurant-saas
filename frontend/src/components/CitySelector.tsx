'use client';

import React from 'react';
import { City } from '../types';
import { MapPin } from 'lucide-react';

interface CitySelectorProps {
  cities: City[];
  selectedCity: string;
  onSelectCity: (citySlug: string) => void;
}

export default function CitySelector({
  cities,
  selectedCity,
  onSelectCity,
}: CitySelectorProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 shrink-0" />
          <h2 className="text-sm sm:text-base md:text-lg font-bold text-slate-900">
            Select Your City
          </h2>
        </div>
        <span className="text-[10px] sm:text-xs text-slate-400 font-medium hidden xs:inline">
          Scroll to explore 6 cities
        </span>
      </div>

      {/* City Chips Horizontal Scroll Bar */}
      <div className="relative">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-0.5 scrollbar-none scroll-smooth">
          <button
            type="button"
            onClick={() => onSelectCity('')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              selectedCity === ''
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>All Cities</span>
            <span className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-800 font-bold">
              {cities.reduce((sum, c) => sum + (c._count?.restaurants || 0), 0)}
            </span>
          </button>

          {cities.map((city) => {
            const isSelected = selectedCity === city.slug;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => onSelectCity(city.slug)}
                className={`flex items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-xl px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  isSelected
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20 ring-2 ring-orange-600 ring-offset-2'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-orange-300 hover:bg-orange-50/50'
                }`}
              >
                <span>{city.name}</span>
                {city._count && city._count.restaurants > 0 && (
                  <span
                    className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full font-bold ${
                      isSelected
                        ? 'bg-orange-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {city._count.restaurants}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

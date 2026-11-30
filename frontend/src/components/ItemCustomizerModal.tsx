'use client';

import React, { useState } from 'react';
import { MenuItem, MenuItemAddon, MenuItemVariant } from '../types';
import { X, Sparkles, Salad, Flame, Check, Info } from 'lucide-react';

interface ItemCustomizerModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ItemCustomizerModal({
  item,
  isOpen,
  onClose,
}: ItemCustomizerModalProps) {
  if (!isOpen || !item) return null;

  const [selectedVariant, setSelectedVariant] = useState<MenuItemVariant | undefined>(
    item.variants && item.variants.length > 0
      ? item.variants.find((v) => v.isDefault) || item.variants[0]
      : undefined
  );

  const [selectedAddons, setSelectedAddons] = useState<MenuItemAddon[]>([]);

  // Toggle addon preview
  const toggleAddon = (addon: MenuItemAddon) => {
    setSelectedAddons((prev) => {
      const exists = prev.some((a) => a.id === addon.id);
      if (exists) {
        return prev.filter((a) => a.id !== addon.id);
      } else {
        return [...prev, addon];
      }
    });
  };

  const basePrice = selectedVariant ? selectedVariant.price : item.price;
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const calculatedTotal = basePrice + addonsTotal;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg overflow-hidden rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl max-h-[90vh] sm:max-h-[85vh] flex flex-col">
        {/* Mobile handle bar */}
        <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2 shrink-0" />

        {/* Header with image */}
        <div className="relative h-40 sm:h-48 w-full bg-slate-100 shrink-0">
          <img
            src={
              item.image ||
              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80'
            }
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/25 to-transparent" />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900 transition-colors z-10"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Badges on image */}
          <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-4 flex items-end justify-between text-white gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                {/* Veg/Non-Veg icon */}
                <span
                  className={`inline-flex items-center justify-center h-3.5 w-3.5 sm:h-4 sm:w-4 border-2 rounded ${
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
                  <span className="flex items-center gap-1 rounded-full bg-amber-500/90 backdrop-blur px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white uppercase tracking-wider">
                    <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Chef's Special
                  </span>
                )}

                {item.isDiet && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-600/90 backdrop-blur px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white uppercase tracking-wider">
                    <Salad className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Diet & Wellness
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-xl font-bold leading-tight drop-shadow-md truncate">
                {item.name}
              </h2>
            </div>

            <div className="text-right shrink-0">
              <span className="text-base sm:text-xl font-extrabold text-amber-300">
                ₹{basePrice}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Information Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
          {item.description && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-100">
              {item.description}
            </p>
          )}

          {/* Portion / Variant Selector */}
          {item.variants && item.variants.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500" /> Portion Sizes
                </h3>
                <span className="text-[10px] sm:text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  Sizes
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {item.variants.map((v) => {
                  const isChosen = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`flex items-center justify-between p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                        isChosen
                          ? 'border-orange-500 bg-orange-50/70 text-orange-950 ring-2 ring-orange-400'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div
                          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isChosen
                              ? 'border-orange-600 bg-orange-600'
                              : 'border-slate-400'
                          }`}
                        >
                          {isChosen && <Check className="h-2 w-2 sm:h-2.5 sm:w-2.5 text-white" />}
                        </div>
                        <span className="truncate">{v.name}</span>
                      </div>
                      <span className="font-bold text-slate-900 shrink-0">₹{v.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extras / Addons list */}
          {item.addons && item.addons.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500" /> Extras & Addons
                </h3>
                <span className="text-[10px] sm:text-xs font-medium text-slate-500">
                  {item.addons.length} Options
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 mb-2.5">
                Click any addon to preview calculated dish price
              </p>

              <div className="space-y-1.5 sm:space-y-2">
                {item.addons.map((addon) => {
                  const isChecked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon)}
                      className={`w-full flex items-center justify-between p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm transition-all ${
                        isChecked
                          ? 'border-amber-500 bg-amber-50/60 text-amber-950 font-semibold ring-1 ring-amber-400'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-md border shrink-0 transition-colors ${
                            isChecked
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
                        </div>
                        <div className="text-left truncate">
                          <span className="font-medium text-slate-800 truncate">
                            {addon.name}
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-orange-600 shrink-0 ml-2">
                        +₹{addon.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* View Only Note */}
          <div className="rounded-2xl bg-amber-50/80 p-3 border border-amber-200 flex items-start gap-2 text-xs text-amber-800">
            <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px] sm:text-xs">
              <span className="font-bold">Digital Menu Preview:</span> This is a digital menu showcase. To place an order, scan the unique QR code on your table at the restaurant.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0 safe-area-bottom">
          <div>
            <span className="block text-[10px] sm:text-[11px] text-slate-500 uppercase font-bold">
              Preview Price
            </span>
            <span className="text-base sm:text-lg font-black text-slate-900">
              ₹{calculatedTotal}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center rounded-xl bg-slate-900 px-5 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 active:scale-98 transition-all"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}

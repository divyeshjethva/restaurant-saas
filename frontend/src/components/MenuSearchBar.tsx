'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MenuItem, MenuCategory } from '../types';
import { Search, X, Sparkles, Salad, ArrowRight, UtensilsCrossed } from 'lucide-react';

interface MenuSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  allItems: MenuItem[];
  categories: MenuCategory[];
  onSelectItem?: (item: MenuItem) => void;
}

export default function MenuSearchBar({
  searchQuery,
  onSearchChange,
  allItems,
  categories,
  onSelectItem,
}: MenuSearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // Filter matching dishes for suggestions (up to 5 items)
  const matchingDishes = trimmedQuery
    ? allItems
        .filter((item) => {
          const nameMatch = item.name.toLowerCase().includes(trimmedQuery);
          const descMatch = item.description?.toLowerCase().includes(trimmedQuery);
          const specialMatch = trimmedQuery.includes('special') && item.isSpecial;
          const dietMatch = trimmedQuery.includes('diet') && item.isDiet;
          return nameMatch || descMatch || specialMatch || dietMatch;
        })
        .slice(0, 5)
    : [];

  // Filter matching categories
  const matchingCategories = trimmedQuery
    ? categories
        .filter((cat) => cat.name.toLowerCase().includes(trimmedQuery))
        .slice(0, 3)
    : [];

  // Popular quick tags when query is empty or short
  const popularKeywords = ['Thali', 'Special', 'Diet', 'Deluxe', 'Dessert'];

  const handleSelectDish = (item: MenuItem) => {
    onSearchChange(item.name);
    setIsOpen(false);
    if (onSelectItem) {
      onSelectItem(item);
    }
  };

  const handleSelectCategory = (catName: string) => {
    onSearchChange(catName);
    setIsOpen(false);
  };

  const handleClear = () => {
    onSearchChange('');
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < matchingDishes.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < matchingDishes.length) {
        handleSelectDish(matchingDishes[selectedIndex]);
      } else {
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-72 md:w-80">
      {/* Search Input Bar */}
      <div className="relative flex items-center">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search dishes, ingredients..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-100 transition-all shadow-sm"
        />

        {/* Clear Button */}
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Live Suggestions Dropdown Box */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50 overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200/90 animate-fadeIn divide-y divide-slate-100 max-h-[75vh] sm:max-h-96 flex flex-col">
          {/* Case 1: User typed something */}
          {trimmedQuery ? (
            <div className="overflow-y-auto p-2 space-y-2">
              {/* Category Suggestions */}
              {matchingCategories.length > 0 && (
                <div className="pb-1.5 px-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Categories
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.name)}
                        className="flex items-center gap-1 rounded-lg bg-orange-50 px-2 py-1 text-[11px] font-semibold text-orange-700 hover:bg-orange-100 transition-colors"
                      >
                        <UtensilsCrossed className="h-3 w-3 text-orange-600" />
                        <span>{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dish Suggestions List */}
              {matchingDishes.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between px-2 pb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Dishes ({matchingDishes.length})
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Press Enter to view
                    </span>
                  </div>

                  <div className="space-y-1">
                    {matchingDishes.map((dish, index) => {
                      const isHighlighted = selectedIndex === index;
                      return (
                        <button
                          key={dish.id}
                          type="button"
                          onClick={() => handleSelectDish(dish)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`w-full flex items-center justify-between gap-2.5 p-2 rounded-xl text-left transition-colors ${
                            isHighlighted
                              ? 'bg-orange-50/80 text-orange-950'
                              : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {/* Dish image thumbnail */}
                            <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                              <img
                                src={
                                  dish.image ||
                                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80'
                                }
                                alt={dish.name}
                                className="h-full w-full object-cover"
                              />
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center justify-center h-3 w-3 border-2 rounded shrink-0 ${
                                    dish.isVeg
                                      ? 'border-emerald-600 bg-white'
                                      : 'border-red-600 bg-white'
                                  }`}
                                >
                                  <span
                                    className={`h-1 w-1 rounded-full ${
                                      dish.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                                    }`}
                                  />
                                </span>
                                <p className="text-xs font-bold truncate">
                                  {dish.name}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 mt-0.5">
                                {dish.isSpecial && (
                                  <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 px-1 py-0.2 rounded">
                                    <Sparkles className="h-2 w-2" /> Special
                                  </span>
                                )}
                                {dish.isDiet && (
                                  <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.2 rounded">
                                    <Salad className="h-2 w-2" /> Diet
                                  </span>
                                )}
                                {dish.description && (
                                  <span className="text-[10px] text-slate-400 truncate">
                                    {dish.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 pl-1">
                            <span className="text-xs font-black text-slate-900">
                              ₹{dish.price}
                            </span>
                            <ArrowRight className="h-3 w-3 text-slate-400" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* No match found */
                <div className="p-4 text-center">
                  <p className="text-xs font-bold text-slate-700">
                    No matching dishes found
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Try searching for thali, paneer, drinks, or chef specials.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Case 2: Input is empty - show trending suggestions */
            <div className="p-3 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1">
                Suggested Searches
              </span>
              <div className="flex flex-wrap gap-1.5">
                {popularKeywords.map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => {
                      onSearchChange(keyword);
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 transition-colors"
                  >
                    <Search className="h-2.5 w-2.5 text-slate-400" />
                    <span>{keyword}</span>
                  </button>
                ))}
              </div>

              {/* Quick Categories shortcut */}
              {categories.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1 mb-1">
                    Menu Categories
                  </span>
                  <div className="space-y-1">
                    {categories.slice(0, 4).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.name)}
                        className="w-full flex items-center justify-between p-1.5 rounded-lg text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-orange-600 transition-colors"
                      >
                        <span className="truncate">{cat.name}</span>
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

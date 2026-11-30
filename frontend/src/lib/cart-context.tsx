'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, MenuItem, MenuItemAddon, MenuItemVariant } from '../types';

interface CartContextType {
  items: CartItem[];
  restaurantId: string | null;
  restaurantSlug: string | null;
  restaurantName: string | null;
  tableNumber: string | null;
  setRestaurantContext: (id: string, slug: string, name: string) => void;
  setTableNumber: (table: string) => void;
  addItem: (
    item: MenuItem,
    variant?: MenuItemVariant,
    addons?: MenuItemAddon[],
    specialInstructions?: string,
    quantity?: number
  ) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  totalItemCount: number;
  subtotal: number;
  taxes: number;
  grandTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantSlug, setRestaurantSlug] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('e_order_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        setItems(parsed.items || []);
        setRestaurantId(parsed.restaurantId || null);
        setRestaurantSlug(parsed.restaurantSlug || null);
        setRestaurantName(parsed.restaurantName || null);
        setTableNumber(parsed.tableNumber || null);
      }
    } catch {
      // ignore
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        'e_order_cart',
        JSON.stringify({
          items,
          restaurantId,
          restaurantSlug,
          restaurantName,
          tableNumber,
        })
      );
    } catch {
      // ignore
    }
  }, [items, restaurantId, restaurantSlug, restaurantName, tableNumber]);

  const setRestaurantContext = (id: string, slug: string, name: string) => {
    // If switching to a different restaurant, clear previous items
    if (restaurantSlug && restaurantSlug !== slug) {
      setItems([]);
    }
    setRestaurantId(id);
    setRestaurantSlug(slug);
    setRestaurantName(name);
  };

  const addItem = (
    item: MenuItem,
    variant?: MenuItemVariant,
    addons: MenuItemAddon[] = [],
    specialInstructions = '',
    quantity = 1
  ) => {
    const addonIdsKey = addons.map((a) => a.id).sort().join(',');
    const cartItemId = `${item.id}_${variant?.id || 'base'}_${addonIdsKey}`;

    const unitPrice =
      (variant ? variant.price : item.price) +
      addons.reduce((sum, a) => sum + a.price, 0);

    setItems((prev) => {
      const existing = prev.find((i) => i.id === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.id === cartItemId
            ? {
                ...i,
                quantity: i.quantity + quantity,
                totalPrice: (i.quantity + quantity) * unitPrice,
              }
            : i
        );
      }

      return [
        ...prev,
        {
          id: cartItemId,
          menuItemId: item.id,
          name: item.name,
          image: item.image,
          isVeg: item.isVeg,
          basePrice: unitPrice,
          variant,
          selectedAddons: addons,
          specialInstructions,
          quantity,
          totalPrice: unitPrice * quantity,
        },
      ];
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setItems((prev) => {
      return prev
        .map((item) => {
          if (item.id === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalPrice: item.basePrice * newQty,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeItem = (cartItemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.totalPrice, 0);
  const taxes = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + taxes;

  return (
    <CartContext.Provider
      value={{
        items,
        restaurantId,
        restaurantSlug,
        restaurantName,
        tableNumber,
        setRestaurantContext,
        setTableNumber,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItemCount,
        subtotal,
        taxes,
        grandTotal,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

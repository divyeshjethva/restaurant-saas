'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../lib/cart-context';
import { placeOrder } from '../lib/api';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  CreditCard,
  Banknote,
  AlertCircle,
} from 'lucide-react';

export default function CartDrawer() {
  const router = useRouter();
  const {
    items,
    restaurantSlug,
    restaurantName,
    tableNumber,
    setTableNumber,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    taxes,
    grandTotal,
    isCartOpen,
    setIsCartOpen,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedTable, setSelectedTable] = useState(tableNumber || '1');
  const [paymentMethod, setPaymentMethod] = useState<
    'CASH' | 'ONLINE_RAZORPAY' | 'ONLINE_STRIPE'
  >('CASH');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isCartOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim()) {
      setErrorMessage('Please enter your name to proceed');
      return;
    }
    if (!restaurantSlug) {
      setErrorMessage('Restaurant reference is missing');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      const orderPayload = {
        restaurantSlug,
        tableNumber: selectedTable || '1',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim() || undefined,
        specialInstructions: orderNotes.trim() || undefined,
        paymentMethod,
        items: items.map((i) => ({
          menuItemId: i.menuItemId,
          variantId: i.variant?.id,
          quantity: i.quantity,
          itemNotes: i.specialInstructions,
          addons: i.selectedAddons.map((a) => ({
            addonId: a.id,
            addonName: a.name,
            price: a.price,
          })),
        })),
      };

      const result = await placeOrder(orderPayload);
      clearCart();
      setIsCartOpen(false);
      router.push(`/order-status/${result.id}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50/80">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600 font-bold">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Your Order</h2>
                {restaurantName && (
                  <p className="text-xs text-slate-500 font-medium">
                    {restaurantName}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-200 text-slate-500 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400 mb-3">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <h3 className="text-base font-bold text-slate-800">Your cart is empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mt-1">
                  Explore delicious dishes from the menu and add them with custom extras!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col p-3 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center justify-center h-3.5 w-3.5 border-2 rounded shrink-0 ${
                            item.isVeg
                              ? 'border-emerald-600 bg-white'
                              : 'border-red-600 bg-white'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                            }`}
                          />
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">
                            {item.name}
                          </h4>
                          {item.variant && (
                            <span className="text-[11px] font-semibold text-slate-500">
                              Portion: {item.variant.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-slate-400 hover:text-red-600 p-1 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Selected Addons preview */}
                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <div className="bg-amber-50/70 rounded-lg p-1.5 text-[11px] text-amber-900 flex flex-wrap gap-1 items-center">
                        <Sparkles className="h-3 w-3 text-amber-600" />
                        <span className="font-semibold">Extras:</span>
                        {item.selectedAddons.map((a) => (
                          <span
                            key={a.id}
                            className="bg-white/80 px-1.5 py-0.5 rounded border border-amber-200 text-[10px]"
                          >
                            {a.name} (+₹{a.price})
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Special instruction preview */}
                    {item.specialInstructions && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-50 px-2 py-1 rounded">
                        Note: {item.specialInstructions}
                      </p>
                    )}

                    {/* Price and quantity row */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-slate-900">
                        ₹{item.totalPrice}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Customer Details Form if items present */}
            {items.length > 0 && (
              <form onSubmit={handleCheckout} className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Order Details
                </h3>

                {/* Table Number */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Table Number
                    </label>
                    <input
                      type="text"
                      value={selectedTable}
                      onChange={(e) => {
                        setSelectedTable(e.target.value);
                        setTableNumber(e.target.value);
                      }}
                      required
                      placeholder="e.g. 1"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      placeholder="e.g. Rahul Sharma"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Phone (Optional for SMS updates)
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>

                {/* Payment Options */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CASH')}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        paymentMethod === 'CASH'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <Banknote className="h-4 w-4 text-emerald-600" />
                      <span>Pay at Counter / Cash</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('ONLINE_RAZORPAY')}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        paymentMethod === 'ONLINE_RAZORPAY'
                          ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <CreditCard className="h-4 w-4 text-blue-600" />
                      <span>UPI / Razorpay</span>
                    </button>
                  </div>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 p-2.5 text-xs text-red-600 border border-red-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Footer with totals & Submit CTA */}
          {items.length > 0 && (
            <div className="border-t border-slate-200 bg-slate-50/90 p-5 space-y-3">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Item Subtotal</span>
                  <span className="font-semibold text-slate-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST & Service (5%)</span>
                  <span className="font-semibold text-slate-900">₹{taxes}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
                  <span>Grand Total</span>
                  <span className="text-orange-600 text-base">₹{grandTotal}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-500 active:scale-98 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? (
                  <span>Placing Order...</span>
                ) : (
                  <>
                    <span>Confirm & Place Order</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

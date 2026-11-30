'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchOrderStatus } from '../../../lib/api';
import {
  CheckCircle2,
  Clock,
  ChefHat,
  BellRing,
  Utensils,
  MapPin,
  ArrowLeft,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';

export default function OrderStatusPage({
  params,
}: {
  params: { orderId: string };
}) {
  const orderId = params.orderId;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchOrderStatus(orderId);
      setOrder(data);
    } catch (err: any) {
      setError('Unable to fetch order status');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    // Poll every 10 seconds for real-time status update
    const interval = setInterval(loadStatus, 10000);
    return () => clearInterval(interval);
  }, [orderId]);

  if (isLoading && !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-600">Checking order status...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md rounded-2xl bg-white p-6 text-center shadow-lg border border-red-200">
          <p className="text-base font-bold text-red-600">{error || 'Order not found'}</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // Status mapping
  const steps = [
    { key: 'PENDING', label: 'Order Placed', desc: 'Sent to restaurant kitchen', icon: Clock },
    { key: 'ACCEPTED', label: 'Accepted', desc: 'Kitchen acknowledged order', icon: CheckCircle2 },
    { key: 'PREPARING', label: 'Preparing', desc: 'Chef is cooking your fresh food', icon: ChefHat },
    { key: 'READY', label: 'Ready', desc: 'Plated & ready to serve', icon: BellRing },
    { key: 'SERVED', label: 'Served', desc: 'Enjoy your delicious meal!', icon: Utensils },
  ];

  const currentStatusIndex = steps.findIndex((s) => s.key === order.status);
  const activeStepIdx = currentStatusIndex === -1 ? 0 : currentStatusIndex;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        {/* Top Back Nav */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Restaurants
          </Link>

          <button
            onClick={loadStatus}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 bg-orange-50 px-2.5 py-1 rounded-lg"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Status
          </button>
        </div>

        {/* Confirmation Card */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-xl border border-slate-200">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-6 text-white text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur mb-3">
              <CheckCircle2 className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black">
              Order Confirmed #{order.orderNumber}
            </h1>
            <p className="text-xs text-orange-100 font-medium mt-1">
              {order.restaurant?.name} • Table {order.tableNumber || '1'}
            </p>
          </div>

          {/* Stepper Progress */}
          <div className="p-6 border-b border-slate-100">
            <div className="space-y-4">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                const isPassed = idx <= activeStepIdx;
                const isCurrent = idx === activeStepIdx;

                return (
                  <div key={step.key} className="flex items-start gap-4">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                        isCurrent
                          ? 'border-orange-600 bg-orange-600 text-white shadow-md shadow-orange-500/30 ring-4 ring-orange-100'
                          : isPassed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-slate-100 text-slate-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-sm font-bold ${
                            isCurrent
                              ? 'text-orange-600 font-extrabold'
                              : isPassed
                              ? 'text-slate-900'
                              : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </h4>
                        {isCurrent && (
                          <span className="animate-pulse rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                            Current Stage
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ordered Items Summary */}
          <div className="p-6 space-y-4 bg-slate-50/50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <ShoppingBag className="h-4 w-4 text-orange-600" /> Items in this Order
            </h3>

            <div className="space-y-2">
              {order.items?.map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200"
                >
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      {item.quantity}x {item.menuItem?.name}
                    </h5>
                    {item.variant && (
                      <span className="text-[10px] text-slate-500">
                        ({item.variant.name})
                      </span>
                    )}

                    {item.addons && item.addons.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {item.addons.map((oa: any) => (
                          <span
                            key={oa.id}
                            className="bg-amber-50 text-amber-800 text-[10px] px-1.5 py-0.5 rounded border border-amber-200"
                          >
                            + {oa.addon?.name} (₹{oa.addon?.price})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-extrabold text-slate-900">
                    ₹{item.totalPrice}
                  </span>
                </div>
              ))}
            </div>

            {/* Total Row */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Total Paid / Payable</span>
              <span className="text-base text-orange-600">₹{order.totalAmount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

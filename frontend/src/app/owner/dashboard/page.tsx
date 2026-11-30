'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  fetchOwnerDashboard,
  addMenuItem,
  toggleMenuItemAvailability,
  deleteMenuItem,
  addTable,
  updateRestaurantProfile,
  toggleRestaurantVisibility,
  fetchSubscriptionPlans,
  subscribeToPlan,
  fetchSmartAnalytics,
} from '../../../lib/api';
import {
  UtensilsCrossed,
  Building2,
  QrCode,
  Sparkles,
  Salad,
  Plus,
  Trash2,
  ExternalLink,
  MapPin,
  Settings,
  ChefHat,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Printer,
  X,
  SlidersHorizontal,
  Home,
  TrendingUp,
  BarChart3,
  Crown,
  Award,
  DollarSign,
  ShoppingBag,
  Layers,
  Zap,
  Check,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

export default function OwnerDashboardPage() {
  const router = useRouter();

  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'menu' | 'tables' | 'analytics' | 'settings'>('menu');

  // Menu filters inside dashboard
  const [menuFilter, setMenuFilter] = useState<'all' | 'special' | 'diet' | 'veg' | 'non-veg'>('all');

  // Add Item Modal state
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemCategoryId, setNewItemCategoryId] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const [newItemImage, setNewItemImage] = useState('');
  const [newItemIsVeg, setNewItemIsVeg] = useState(true);
  const [newItemIsSpecial, setNewItemIsSpecial] = useState(false);
  const [newItemIsDiet, setNewItemIsDiet] = useState(false);
  const [isSubmittingItem, setIsSubmittingItem] = useState(false);

  // Add Table state
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState('4');
  const [isSubmittingTable, setIsSubmittingTable] = useState(false);

  // Settings state
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCuisines, setEditCuisines] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Visibility toggle & toast state
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);
  const [visibilityToast, setVisibilityToast] = useState('');

  // QR preview modal state
  const [previewQrTable, setPreviewQrTable] = useState<any>(null);

  // Subscription Plans & Paywall Modal state
  const [plans, setPlans] = useState<any[]>([]);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribingPlanSlug, setSubscribingPlanSlug] = useState<string | null>(null);

  // Smart Analytics state
  const [analyticsData, setAnalyticsData] = useState<any | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Load session & dashboard
  const loadDashboardData = async (authToken: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetchOwnerDashboard(authToken);
      setData(res);

      if (res.restaurant) {
        setEditName(res.restaurant.name || '');
        setEditDescription(res.restaurant.description || '');
        setEditPhone(res.restaurant.phone || '');
        setEditAddress(res.restaurant.address || '');
        setEditCuisines(res.restaurant.cuisineTypes || '');
        if (res.restaurant.categories && res.restaurant.categories.length > 0) {
          setNewItemCategoryId(res.restaurant.categories[0].id);
        }

        // Automatic paywall trigger if no active subscription!
        if (!res.hasActiveSubscription) {
          setIsPlanModalOpen(true);
        }

        // Preload analytics if Pro Plan
        if (res.hasAnalyticsAccess) {
          loadAnalytics(authToken, res.restaurant.id);
        }
      }

      // Fetch all available plans
      fetchSubscriptionPlans()
        .then((p) => setPlans(p))
        .catch(() => {});
    } catch (err: any) {
      setError(err.message || 'Failed to load hotel dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAnalytics = async (authToken: string, restaurantId: string) => {
    try {
      setIsLoadingAnalytics(true);
      const res = await fetchSmartAnalytics(authToken, restaurantId);
      setAnalyticsData(res);
    } catch (err: any) {
      console.error('Failed to load analytics:', err);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('orderqr_token');
    const storedUser = localStorage.getItem('orderqr_user');

    if (!storedToken) {
      router.push('/auth?mode=login');
      return;
    }

    setToken(storedToken);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // ignore
      }
    }

    loadDashboardData(storedToken);
  }, []);

  // Check URL query parameters for direct tab / modal navigation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const modalParam = params.get('modal');

      if (
        tabParam === 'analytics' ||
        tabParam === 'tables' ||
        tabParam === 'settings' ||
        tabParam === 'menu'
      ) {
        setActiveTab(tabParam as any);
      }
      if (modalParam === 'plans') {
        setIsPlanModalOpen(true);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('orderqr_token');
    localStorage.removeItem('orderqr_user');
    router.push('/auth?mode=login');
  };

  // Toggle Public Website Visibility Handler
  const handleToggleVisibility = async (targetValue?: boolean) => {
    if (!token || !data?.restaurant?.id) return;
    const currentState = data.restaurant.isPubliclyListed ?? true;
    const nextState = targetValue !== undefined ? targetValue : !currentState;

    try {
      setIsTogglingVisibility(true);
      const res = await toggleRestaurantVisibility(token, nextState, data.restaurant.id);

      setData((prev: any) => ({
        ...prev,
        restaurant: {
          ...prev.restaurant,
          isPubliclyListed: res.isPubliclyListed,
        },
      }));

      setVisibilityToast(
        res.isPubliclyListed
          ? 'Hotel is now publicly visible on website directory!'
          : 'Hotel is hidden from directory (only accessible via table QR).'
      );
      setTimeout(() => setVisibilityToast(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update visibility');
    } finally {
      setIsTogglingVisibility(false);
    }
  };

  // Subscribe / Upgrade Plan Handler
  const handleSubscribe = async (planSlug: string) => {
    if (!token || !data?.restaurant?.id) return;
    try {
      setIsSubscribing(true);
      setSubscribingPlanSlug(planSlug);

      const res = await subscribeToPlan(token, data.restaurant.id, planSlug, 'SIMULATED');

      setVisibilityToast(res.message || 'Plan activated successfully!');
      setTimeout(() => setVisibilityToast(''), 4000);

      setIsPlanModalOpen(false);
      await loadDashboardData(token);
    } catch (err: any) {
      alert(err.message || 'Failed to subscribe to plan');
    } finally {
      setIsSubscribing(false);
      setSubscribingPlanSlug(null);
    }
  };

  // Add Item Handler
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !data?.restaurant?.id) return;
    if (!newItemName.trim() || !newItemPrice || !newItemCategoryId) return;

    try {
      setIsSubmittingItem(true);
      await addMenuItem(token, {
        restaurantId: data.restaurant.id,
        categoryId: newItemCategoryId,
        name: newItemName.trim(),
        price: Number(newItemPrice),
        description: newItemDescription.trim(),
        imageUrl: newItemImage.trim() || undefined,
        isVeg: newItemIsVeg,
        isSpecial: newItemIsSpecial,
        isDiet: newItemIsDiet,
      });

      setIsAddItemOpen(false);
      setNewItemName('');
      setNewItemPrice('');
      setNewItemDescription('');
      setNewItemImage('');
      setNewItemIsVeg(true);
      setNewItemIsSpecial(false);
      setNewItemIsDiet(false);

      loadDashboardData(token);
    } catch (err: any) {
      alert(err.message || 'Failed to add item');
    } finally {
      setIsSubmittingItem(false);
    }
  };

  // Toggle Item Availability
  const handleToggleItem = async (itemId: string) => {
    if (!token) return;
    try {
      await toggleMenuItemAvailability(token, itemId);
      loadDashboardData(token);
    } catch (err: any) {
      alert(err.message || 'Failed to toggle availability');
    }
  };

  // Delete Item
  const handleDeleteItem = async (itemId: string) => {
    if (!token) return;
    if (!confirm('Are you sure you want to delete this dish from your menu?')) return;
    try {
      await deleteMenuItem(token, itemId);
      loadDashboardData(token);
    } catch (err: any) {
      alert(err.message || 'Failed to delete dish');
    }
  };

  // Add Table Handler (with table limits check)
  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !data?.restaurant?.id) return;
    if (!newTableNumber.trim()) return;

    if (data.tableUsage?.isLimitReached) {
      alert(
        `Table limit reached (${data.tableUsage.current}/${data.tableUsage.max} tables). Please upgrade to Plus or Pro plan.`
      );
      setIsAddTableOpen(false);
      setIsPlanModalOpen(true);
      return;
    }

    try {
      setIsSubmittingTable(true);
      await addTable(token, {
        restaurantId: data.restaurant.id,
        tableNumber: newTableNumber.trim(),
        capacity: Number(newTableCapacity) || 4,
      });

      setIsAddTableOpen(false);
      setNewTableNumber('');
      loadDashboardData(token);
    } catch (err: any) {
      alert(err.message || 'Failed to add table');
    } finally {
      setIsSubmittingTable(false);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !data?.restaurant?.id) return;

    try {
      setIsSavingSettings(true);
      setStatusMessage('');
      await updateRestaurantProfile(token, {
        id: data.restaurant.id,
        name: editName.trim(),
        description: editDescription.trim(),
        phone: editPhone.trim(),
        address: editAddress.trim(),
        cuisineTypes: editCuisines.trim(),
      });
      setStatusMessage('Settings updated successfully!');
      loadDashboardData(token);
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  if (isLoading && !data) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-xs sm:text-sm font-semibold text-slate-600">Loading hotel dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg border border-red-200">
          <p className="text-sm sm:text-base font-bold text-red-600">{error || 'Dashboard unavailable'}</p>
          <button
            onClick={() => token && loadDashboardData(token)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const { restaurant, stats, subscription, tableUsage, hasActiveSubscription, hasAnalyticsAccess } = data;
  const allItems: any[] = data.items || [];
  const isPubliclyListed = restaurant.isPubliclyListed ?? true;

  // Filter items in menu view
  const filteredItems = allItems.filter((i) => {
    if (menuFilter === 'special') return i.isSpecial;
    if (menuFilter === 'diet') return i.isDiet;
    if (menuFilter === 'veg') return i.isVeg;
    if (menuFilter === 'non-veg') return !i.isVeg;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20 w-full overflow-x-hidden">
      {/* Toast Notification Banner */}
      {visibilityToast && (
        <div className="fixed top-6 right-4 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-2xl border border-slate-700 animate-fadeIn text-xs sm:text-sm font-bold">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{visibilityToast}</span>
        </div>
      )}

      {/* Top Banner & Header */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white shadow-lg shrink-0">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-white">
                    {restaurant.name}
                  </h1>

                  {/* KYC Verification Status Badge */}
                  {restaurant.isKycVerified ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                      <ShieldCheck className="h-3 w-3" />
                      Verified Partner
                    </span>
                  ) : (
                    <Link
                      href="/owner/profile"
                      className="flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                      title="Click to complete verification"
                    >
                      <ShieldAlert className="h-3 w-3" />
                      KYC Pending
                    </Link>
                  )}

                  {/* Public Visibility Live Badge */}
                  {isPubliclyListed ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                      <Globe className="h-3 w-3" />
                      Public on Website
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
                      <Lock className="h-3 w-3" />
                      Hidden from Directory
                    </span>
                  )}

                  {/* Subscription Plan Live Badge */}
                  {subscription ? (
                    <button
                      type="button"
                      onClick={() => setIsPlanModalOpen(true)}
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition-transform hover:scale-105 ${
                        subscription.plan?.slug === 'pro'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : subscription.plan?.slug === 'plus'
                          ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                          : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                      }`}
                    >
                      {subscription.plan?.slug === 'pro' ? (
                        <Crown className="h-3 w-3 text-amber-400" />
                      ) : subscription.plan?.slug === 'plus' ? (
                        <Sparkles className="h-3 w-3 text-orange-400" />
                      ) : (
                        <Layers className="h-3 w-3 text-blue-400" />
                      )}
                      <span>{subscription.plan?.name}</span>
                      <span className="text-[9px] opacity-75">
                        {subscription.plan?.maxTables ? `(Max ${subscription.plan.maxTables} Tables)` : '(Unlimited)'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsPlanModalOpen(true)}
                      className="flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-[10px] font-bold text-red-300 border border-red-500/40 hover:bg-red-500/30"
                    >
                      <AlertTriangle className="h-3 w-3" />
                      No Subscription
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-orange-400" /> {restaurant.cityName}
                  </span>
                  <span>•</span>
                  <span>Owner: {user?.name || 'Manager'}</span>
                </p>
              </div>
            </div>

            {/* Quick Actions in Header */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Back to Website Home Link */}
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/90 hover:bg-slate-700 hover:text-white px-3 py-2 text-xs font-semibold text-slate-300 transition-colors shadow-sm"
                title="Go to Website Directory"
              >
                <Home className="h-3.5 w-3.5 text-orange-400" />
                <span className="hidden sm:inline">Website</span>
              </Link>

              {/* Subscription Plans Modal Trigger */}
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 px-3.5 py-2 text-xs font-bold text-amber-300 transition-colors shadow-sm"
              >
                <Crown className="h-4 w-4 text-amber-400" />
                <span>{hasActiveSubscription ? 'Change Plan' : 'Subscribe Plan'}</span>
              </button>

              {/* Profile & KYC Verification Link */}
              <Link
                href="/owner/profile"
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-3.5 py-2 text-xs font-bold text-emerald-300 transition-colors shadow-sm"
                title="Manage Hotel Profile & KYC Documentation Verification"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Profile & KYC</span>
                {restaurant.isKycVerified ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                )}
              </Link>

              {/* Settings Quick Icon Button */}
              <button
                type="button"
                onClick={() => setIsQuickSettingsOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs font-bold text-white transition-colors shadow-sm"
                title="Hotel Settings & Public Visibility"
              >
                <Settings className="h-4 w-4 text-orange-400" />
                <span className="hidden xs:inline">Settings</span>
              </button>

              <Link
                href={`/hotel/${restaurant.slug}`}
                target="_blank"
                className="flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-bold text-white transition-colors"
              >
                <Eye className="h-3.5 w-3.5 text-orange-400" />
                <span className="hidden xs:inline">Live Menu</span>
                <ExternalLink className="h-3 w-3" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Profile & KYC Onboarding Alert Banner */}
        {(!restaurant.isKycVerified || (data.profileCompletion && data.profileCompletion.percentage < 100)) && (
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-amber-600 p-0.5 shadow-lg">
            <div className="rounded-[14px] bg-slate-900 p-4 sm:p-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30 shrink-0 mt-0.5">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-base font-bold text-white">
                      Action Required: Complete Hotel Profile & KYC Verification
                    </h3>
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                      {data.profileCompletion ? `${data.profileCompletion.percentage}% Completed` : 'Incomplete'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                    Complete your FSSAI food license verification, legal business entity, and bank payout account to display the Official Verified Partner Badge and activate online settlements.
                  </p>
                  {data.profileCompletion?.missingFields && data.profileCompletion.missingFields.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Missing:</span>
                      {data.profileCompletion.missingFields.slice(0, 3).map((f: string, i: number) => (
                        <span
                          key={i}
                          className="text-[10px] font-semibold bg-white/10 text-amber-200 px-2 py-0.5 rounded-md border border-white/10"
                        >
                          {f}
                        </span>
                      ))}
                      {data.profileCompletion.missingFields.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-medium">
                          +{data.profileCompletion.missingFields.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <Link
                  href="/owner/profile"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:shadow-lg transition-all"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Complete Profile & Verify →</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Metric Cards Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Dishes
            </span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-black text-slate-900">{stats.totalDishes}</span>
              <UtensilsCrossed className="h-5 w-5 text-orange-500" />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              {stats.vegDishes} Veg • {stats.nonVegDishes} Non-Veg
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Chef's Specials
            </span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-black text-amber-600">{stats.specialDishes}</span>
              <Sparkles className="h-5 w-5 text-amber-500" />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Signature recipes featured</p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Diet & Healthy
            </span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-black text-emerald-600">{stats.dietDishes}</span>
              <Salad className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Nutrition & wellness bites</p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              QR Tables Limit
            </span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-black text-slate-900">
                {tableUsage?.max !== null ? `${tableUsage?.current || 0}/${tableUsage?.max}` : `${tableUsage?.current || 0}`}
              </span>
              <QrCode className="h-5 w-5 text-blue-500" />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              {tableUsage?.max === null ? 'Unlimited (Pro Plan)' : `${tableUsage?.remaining ?? 0} seats left`}
            </p>
          </div>
        </div>

        {/* Dashboard Tab Navigation Bar */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all shrink-0 ${
              activeTab === 'menu'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" />
            <span>Menu Dishes ({allItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tables')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all shrink-0 ${
              activeTab === 'tables'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <QrCode className="h-4 w-4" />
            <span>
              Table Standees & QR ({restaurant.tables.length}
              {tableUsage?.max ? `/${tableUsage.max}` : ''})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('analytics');
              if (token && data?.restaurant?.id && !analyticsData) {
                loadAnalytics(token, data.restaurant.id);
              }
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all shrink-0 ${
              activeTab === 'analytics'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <TrendingUp className="h-4 w-4 text-amber-400" />
            <span>Smart Analytics</span>
            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 border border-amber-300">
              Pro
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all shrink-0 ${
              activeTab === 'settings'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Hotel Settings & Visibility</span>
          </button>
        </div>

        {/* TAB 1: MENU DISHES MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            {/* Header with Add Button and Quick Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setMenuFilter('all')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    menuFilter === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  All ({allItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMenuFilter('special')}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    menuFilter === 'special'
                      ? 'bg-amber-500 text-white'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  <Sparkles className="h-3 w-3" /> Special ({stats.specialDishes})
                </button>
                <button
                  type="button"
                  onClick={() => setMenuFilter('diet')}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    menuFilter === 'diet'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  <Salad className="h-3 w-3" /> Diet ({stats.dietDishes})
                </button>
                <button
                  type="button"
                  onClick={() => setMenuFilter('veg')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    menuFilter === 'veg'
                      ? 'bg-green-700 text-white'
                      : 'bg-green-50 text-green-800 border border-green-200'
                  }`}
                >
                  Veg ({stats.vegDishes})
                </button>
              </div>

              {/* Add New Dish CTA */}
              <button
                type="button"
                onClick={() => setIsAddItemOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-orange-500 active:scale-95 transition-all shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Food Item</span>
              </button>
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div className="flex gap-3">
                    <div className="h-20 w-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                      <img
                        src={
                          item.imageUrl ||
                          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80'
                        }
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center justify-center h-3.5 w-3.5 border-2 rounded shrink-0 ${
                            item.isVeg ? 'border-emerald-600 bg-white' : 'border-red-600 bg-white'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                            }`}
                          />
                        </span>

                        {item.isSpecial && (
                          <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            <Sparkles className="h-2.5 w-2.5 text-amber-500" /> Special
                          </span>
                        )}

                        {item.isDiet && (
                          <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            <Salad className="h-2.5 w-2.5 text-emerald-600" /> Diet
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 truncate mt-1">
                        {item.name}
                      </h4>
                      <p className="text-xs font-black text-slate-900 mt-0.5">₹{item.price}</p>
                      {item.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleItem(item.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors ${
                        item.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {item.isAvailable ? '● In Stock' : '○ Out of Stock'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete dish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: TABLE STANDEES & QR CODE MANAGEMENT (WITH PLAN CAPACITY) */}
        {activeTab === 'tables' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    Restaurant Tables & QR Standees
                  </h3>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      tableUsage?.isLimitReached
                        ? 'bg-red-100 text-red-700 border border-red-200'
                        : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {tableUsage?.max === null
                      ? `${tableUsage?.current || 0} Tables (Unlimited Pro)`
                      : `${tableUsage?.current || 0} / ${tableUsage?.max} Tables Used`}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {tableUsage?.max === null
                    ? 'You have unlimited tables on the Pro Plan.'
                    : tableUsage?.isLimitReached
                    ? `Plan limit reached (${tableUsage.max} tables). Upgrade plan to generate more tables.`
                    : `${tableUsage?.remaining} more tables can be generated on ${subscription?.plan?.name || 'current plan'}.`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {tableUsage?.isLimitReached && (
                  <button
                    type="button"
                    onClick={() => setIsPlanModalOpen(true)}
                    className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    <span>Upgrade Plan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (tableUsage?.isLimitReached) {
                      setIsPlanModalOpen(true);
                    } else {
                      setIsAddTableOpen(true);
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-orange-500 transition-all shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Table</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {restaurant.tables.map((t: any) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col items-center text-center space-y-3"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-slate-700">
                      Table {t.tableNumber}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Capacity: {t.capacity} Guests
                    </span>
                  </div>

                  {/* QR Standee Preview Box */}
                  <div className="relative p-3 rounded-xl bg-slate-50 border border-slate-200 w-full flex flex-col items-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
                        t.qrCodeUrl || `http://localhost:3000/hotel/${restaurant.slug}?table=${t.tableNumber}`
                      )}`}
                      alt={`Table ${t.tableNumber} QR`}
                      className="h-28 w-28 object-contain rounded-lg shadow-sm bg-white p-1"
                    />
                    <span className="text-[10px] font-bold text-orange-600 mt-2">
                      Scan Table {t.tableNumber}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewQrTable(t)}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-slate-200 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5 text-slate-500" />
                      <span>Preview</span>
                    </button>

                    <a
                      href={`/hotel/${restaurant.slug}?table=${t.tableNumber}`}
                      target="_blank"
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-orange-50 border border-orange-200 py-1.5 text-xs font-bold text-orange-700 hover:bg-orange-100 transition-colors"
                    >
                      <span>Open Link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SMART ANALYTICS DASHBOARD (MONTHLY PROFIT & TOP DISHES) */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {!hasAnalyticsAccess ? (
              // LOCKED PRO FEATURE PAYWALL BANNER
              <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 p-6 sm:p-10 text-white shadow-xl border border-amber-500/30 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  <Crown className="h-8 w-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black">
                  Smart Analytics is a Pro Plan Feature
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                  Upgrade to the **Pro Plan (₹439/month)** to unlock AI-powered dining insights: discover which month generated the highest profit, track food cost margins, and view your top-selling dishes leaderboard.
                </p>

                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setIsPlanModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-500/30 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Crown className="h-4 w-4" />
                    <span>Upgrade to Pro Plan (₹439/mo)</span>
                  </button>
                </div>
              </div>
            ) : isLoadingAnalytics && !analyticsData ? (
              <div className="flex min-h-[40vh] items-center justify-center bg-white rounded-3xl p-8 border border-slate-200">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
                  <p className="text-xs font-semibold text-slate-600">Calculating profit & sales trends...</p>
                </div>
              </div>
            ) : analyticsData ? (
              <div className="space-y-6">
                {/* 4 Top KPI Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* KPI 1: Highest Profit Month */}
                  <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-md relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100">
                        Highest Profit Month
                      </span>
                      <Award className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div className="mt-2">
                      <h4 className="text-xl sm:text-2xl font-black">
                        {analyticsData.summary?.bestProfitMonth?.month || 'Current Month'}
                      </h4>
                      <p className="text-xs text-emerald-100 mt-1">
                        Net Profit: ₹{analyticsData.summary?.bestProfitMonth?.profit.toLocaleString()} (
                        {analyticsData.summary?.bestProfitMonth?.margin}% Margin)
                      </p>
                    </div>
                  </div>

                  {/* KPI 2: Top-Selling Dish */}
                  <div className="rounded-3xl bg-gradient-to-br from-orange-600 to-amber-600 p-5 text-white shadow-md relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-100">
                        #1 Top-Selling Dish
                      </span>
                      <Sparkles className="h-6 w-6 text-orange-200" />
                    </div>
                    <div className="mt-2">
                      <h4 className="text-lg font-black truncate">
                        {analyticsData.summary?.topSellingDish?.name || 'Signature Dish'}
                      </h4>
                      <p className="text-xs text-orange-100 mt-1">
                        {analyticsData.summary?.topSellingDish?.quantitySold} Orders Sold • ₹
                        {analyticsData.summary?.topSellingDish?.totalRevenue.toLocaleString()} Revenue
                      </p>
                    </div>
                  </div>

                  {/* KPI 3: Total Lifetime Sales */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Total Revenue
                      </span>
                      <DollarSign className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="mt-2">
                      <h4 className="text-2xl font-black text-slate-900">
                        ₹{analyticsData.summary?.totalRevenue.toLocaleString()}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Net Profit: ₹{analyticsData.summary?.totalProfit.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* KPI 4: Average Order Ticket */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Avg Dining Ticket
                      </span>
                      <ShoppingBag className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="mt-2">
                      <h4 className="text-2xl font-black text-slate-900">
                        ₹{analyticsData.summary?.averageOrderValue.toLocaleString()}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Across {analyticsData.summary?.totalOrders} completed dining orders
                      </p>
                    </div>
                  </div>
                </div>

                {/* AALEKH 1: MONTHLY REVENUE & NET PROFIT COMPARISON DUAL-BAR GRAPH */}
                <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                          <BarChart3 className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Monthly Revenue & Net Profit Comparison Graph
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Visual dual-column chart comparing gross revenue versus net profit across operating months
                      </p>
                    </div>

                    {/* Chart Legend */}
                    <div className="flex items-center gap-3 text-xs font-bold flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-full bg-gradient-to-r from-orange-500 to-amber-500" />
                        <span className="text-slate-700">Gross Revenue</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                        <span className="text-slate-700">Net Profit</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Bar Graph Area */}
                  {(() => {
                    const months = analyticsData.monthlyBreakdown || [];
                    const maxVal = Math.max(...months.map((m: any) => m.revenue), 1000);
                    const chartHeight = 220; // px
                    const bestMonthName = analyticsData.summary?.bestProfitMonth?.month;

                    return (
                      <div className="relative pt-8 pb-2">
                        {/* Background Grid Lines & Y-Axis Reference Labels */}
                        <div className="absolute inset-0 pt-8 pb-14 flex flex-col justify-between pointer-events-none">
                          {[1, 0.75, 0.5, 0.25, 0].map((ratio, i) => (
                            <div key={i} className="flex items-center gap-2 w-full">
                              <span className="text-[10px] font-semibold text-slate-400 w-12 text-right shrink-0">
                                ₹{Math.round((maxVal * ratio) / 1000)}k
                              </span>
                              <div className="h-[1px] w-full border-t border-dashed border-slate-200" />
                            </div>
                          ))}
                        </div>

                        {/* Chart Columns Container */}
                        <div className="relative z-10 pl-14 pr-2 flex items-end justify-around gap-2 sm:gap-6 min-h-[290px]">
                          {months.map((m: any, idx: number) => {
                            const isBest = bestMonthName === m.month;
                            const revHeight = Math.max(16, Math.round((m.revenue / maxVal) * chartHeight));
                            const profitHeight = Math.max(12, Math.round((m.profit / maxVal) * chartHeight));

                            return (
                              <div
                                key={idx}
                                className="flex-1 flex flex-col items-center group relative max-w-[120px]"
                              >
                                {/* Highest Profit Floating Badge */}
                                {isBest && (
                                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 px-2.5 py-0.5 text-[10px] font-black uppercase shadow-md whitespace-nowrap animate-bounce">
                                    <Crown className="h-3 w-3" />
                                    <span>Highest Profit</span>
                                  </div>
                                )}

                                {/* Grouped Columns Area */}
                                <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2.5">
                                  {/* Bar 1: Gross Revenue */}
                                  <div className="flex-1 flex flex-col items-center">
                                    <span className="text-[10px] sm:text-[11px] font-extrabold text-orange-600 mb-1 opacity-90 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                      ₹{Math.round(m.revenue / 1000)}k
                                    </span>
                                    <div
                                      style={{ height: `${revHeight}px` }}
                                      className={`w-full rounded-t-xl transition-all duration-300 shadow-sm ${
                                        isBest
                                          ? 'bg-gradient-to-t from-orange-600 via-orange-500 to-amber-400 ring-2 ring-orange-400/50'
                                          : 'bg-gradient-to-t from-orange-500 to-amber-400 group-hover:from-orange-600 group-hover:to-amber-500'
                                      }`}
                                      title={`${m.month}: Gross Revenue ₹${m.revenue.toLocaleString()}`}
                                    />
                                  </div>

                                  {/* Bar 2: Net Profit */}
                                  <div className="flex-1 flex flex-col items-center">
                                    <span className="text-[10px] sm:text-[11px] font-extrabold text-emerald-700 mb-1 opacity-90 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                      ₹{Math.round(m.profit / 1000)}k
                                    </span>
                                    <div
                                      style={{ height: `${profitHeight}px` }}
                                      className={`w-full rounded-t-xl transition-all duration-300 shadow-sm ${
                                        isBest
                                          ? 'bg-gradient-to-t from-emerald-600 via-emerald-500 to-teal-400 ring-2 ring-emerald-400/50'
                                          : 'bg-gradient-to-t from-emerald-500 to-teal-400 group-hover:from-emerald-600 group-hover:to-teal-500'
                                      }`}
                                      title={`${m.month}: Net Profit ₹${m.profit.toLocaleString()} (${m.margin}% Margin)`}
                                    />
                                  </div>
                                </div>

                                {/* X-Axis Month & Orders Label */}
                                <div className="mt-3 text-center border-t border-slate-200 pt-2 w-full">
                                  <span
                                    className={`text-xs font-bold block truncate ${
                                      isBest ? 'text-emerald-700 font-black' : 'text-slate-800'
                                    }`}
                                  >
                                    {m.month.split(' ')[0]}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">
                                    {m.ordersCount} Orders
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Summary Metric Strip below Aalekh */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
                    <div className="rounded-2xl bg-orange-50/60 p-3.5 border border-orange-200/80 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
                          Total Revenue
                        </span>
                        <p className="text-lg font-black text-slate-900 mt-0.5">
                          ₹{analyticsData.summary?.totalRevenue.toLocaleString()}
                        </p>
                      </div>
                      <DollarSign className="h-5 w-5 text-orange-600" />
                    </div>

                    <div className="rounded-2xl bg-emerald-50/60 p-3.5 border border-emerald-200/80 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          Total Net Profit
                        </span>
                        <p className="text-lg font-black text-emerald-800 mt-0.5">
                          ₹{analyticsData.summary?.totalProfit.toLocaleString()}
                        </p>
                      </div>
                      <Award className="h-5 w-5 text-emerald-600" />
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Average Profit Margin
                        </span>
                        <p className="text-lg font-black text-slate-900 mt-0.5">
                          {analyticsData.summary?.bestProfitMonth?.margin || 57}%
                        </p>
                      </div>
                      <TrendingUp className="h-5 w-5 text-slate-600" />
                    </div>
                  </div>
                </div>

                {/* AALEKH 2: COST VS PROFIT DISTRIBUTION BREAKDOWN BAR */}
                <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Dining Revenue Distribution Breakdown
                      </h3>
                      <p className="text-xs text-slate-500">
                        Operational proportion between Net Profit, Food Cost, and Taxes
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-700">100% Sales Share</span>
                  </div>

                  {/* Multi-segment stacked distribution graph bar */}
                  <div className="h-5 w-full bg-slate-100 rounded-2xl overflow-hidden flex shadow-inner">
                    <div
                      style={{ width: '57%' }}
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      title="Net Profit: 57%"
                    />
                    <div
                      style={{ width: '38%' }}
                      className="h-full bg-gradient-to-r from-orange-400 to-amber-500"
                      title="Food & Preparation Cost: 38%"
                    />
                    <div
                      style={{ width: '5%' }}
                      className="h-full bg-slate-400"
                      title="Taxes & Charges: 5%"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-emerald-500 shrink-0" />
                      <span className="text-slate-600">
                        Net Profit: <strong className="text-emerald-700">57% (₹{analyticsData.summary?.totalProfit.toLocaleString()})</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-orange-400 shrink-0" />
                      <span className="text-slate-600">
                        Food Cost: <strong className="text-orange-700">38% (₹{Math.round(analyticsData.summary?.totalRevenue * 0.38).toLocaleString()})</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-slate-400 shrink-0" />
                      <span className="text-slate-600">
                        Taxes: <strong className="text-slate-800">5% (₹{Math.round(analyticsData.summary?.totalRevenue * 0.05).toLocaleString()})</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* AALEKH 3: TOP-SELLING DISHES GRAPHICAL SALES CHART */}
                <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-amber-500" />
                        <span>Top-Selling Dishes Popularity Graph</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Visual sales comparison bar graph showing exact orders sold and revenue generated
                      </p>
                    </div>
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                      Ranked by Customer Orders
                    </span>
                  </div>

                  <div className="space-y-4">
                    {analyticsData.topDishes?.map((dish: any, idx: number) => {
                      const maxSold = analyticsData.topDishes[0]?.quantitySold || 1;
                      const popularityPct = Math.max(12, Math.round((dish.quantitySold / maxSold) * 100));

                      return (
                        <div
                          key={dish.menuItemId}
                          className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-xl font-black text-xs shrink-0 ${
                                  idx === 0
                                    ? 'bg-amber-500 text-white shadow-md'
                                    : idx === 1
                                    ? 'bg-slate-300 text-slate-800'
                                    : idx === 2
                                    ? 'bg-amber-700 text-white'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                #{idx + 1}
                              </div>

                              <div className="h-10 w-10 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                                <img
                                  src={
                                    dish.imageUrl ||
                                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80'
                                  }
                                  alt={dish.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>

                              <div className="min-w-0">
                                <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                  {dish.name}
                                </h4>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {dish.categoryName} • ₹{dish.price}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-xs sm:text-sm font-black text-slate-900 block">
                                {dish.quantitySold} Orders Sold
                              </span>
                              <span className="text-xs font-bold text-emerald-700">
                                ₹{dish.totalRevenue.toLocaleString()} Revenue
                              </span>
                            </div>
                          </div>

                          {/* Graphical Visual Bar with exact percentages */}
                          <div className="space-y-1">
                            <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
                              <div
                                style={{ width: `${popularityPct}%` }}
                                className={`h-full rounded-full transition-all duration-500 ${
                                  idx === 0
                                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600'
                                    : 'bg-gradient-to-r from-orange-400 to-amber-500'
                                }`}
                              />
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                              <span>Popularity Share</span>
                              <span className="font-bold text-slate-700">{popularityPct}% of top dish sales</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 4: HOTEL PROFILE, SETTINGS & PUBLIC DIRECTORY VISIBILITY */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-3xl">
            {/* PUBLIC DIRECTORY VISIBILITY TOGGLE CARD */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900">
                <Globe className="h-6 w-6 text-orange-600" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Public Website Directory Visibility
                  </h3>
                  <p className="text-xs text-slate-500">
                    Control whether your hotel appears publicly on the OrderQR website directory and city lists.
                  </p>
                </div>
              </div>

              {/* The Toggle Box */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isPubliclyListed ? (
                      <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Visible on Public Website Directory
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-sm font-bold text-amber-700">
                        <Lock className="h-4 w-4 text-amber-600" />
                        Hidden from Public Website (Private Mode)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 max-w-lg leading-relaxed">
                    {isPubliclyListed
                      ? 'Your hotel is currently visible on the homepage, city listings, and search. Normal website visitors can discover your hotel.'
                      : 'Your hotel is currently hidden from the public homepage and city lists. Only customers scanning your table QR codes can access the menu.'}
                  </p>
                </div>

                {/* Interactive Toggle Switch Button */}
                <button
                  type="button"
                  disabled={isTogglingVisibility}
                  onClick={() => handleToggleVisibility(!isPubliclyListed)}
                  className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
                    isPubliclyListed ? 'bg-orange-600' : 'bg-slate-300'
                  }`}
                  role="switch"
                  aria-checked={isPubliclyListed}
                >
                  <span
                    className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      isPubliclyListed ? 'translate-x-8' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* General Hotel Profile Settings Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Hotel Profile & Contact Details
                </h3>
                <p className="text-xs text-slate-500">
                  Update your public hotel description, address, and primary cuisines.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Restaurant / Hotel Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Description / Welcome Note
                  </label>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Cuisines
                    </label>
                    <input
                      type="text"
                      value={editCuisines}
                      onChange={(e) => setEditCuisines(e.target.value)}
                      placeholder="e.g. Gujarati, Continental, North Indian"
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Physical Address
                  </label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    placeholder="e.g. Near SG Highway, Satellite, Ahmedabad"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>

                {statusMessage && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{statusMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="rounded-xl bg-orange-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-orange-500 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {isSavingSettings ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: SUBSCRIPTION PLANS & MANDATORY PAYWALL MODAL */}
      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600">
                    <Crown className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                    {hasActiveSubscription ? 'Manage Your Subscription Plan' : 'Choose Your Subscription Plan'}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {hasActiveSubscription
                    ? 'Upgrade or renew your plan to scale tables and access Smart Analytics.'
                    : 'An active subscription is required to unlock your restaurant dashboard, digital QR menu, and table standees.'}
                </p>
              </div>

              {/* Close Button: Only enabled if user ALREADY has an active subscription! */}
              {hasActiveSubscription && (
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="p-2 rounded-full text-slate-400 hover:bg-slate-100 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* If no subscription, show mandatory requirement alert */}
            {!hasActiveSubscription && (
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                <span>
                  Please select a subscription plan below to activate your account. You can upgrade or cancel anytime.
                </span>
              </div>
            )}

            {/* 3 Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-2">
              {/* PLAN 1: BASIC (₹149) */}
              <div
                className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between border-2 transition-all relative ${
                  subscription?.plan?.slug === 'basic'
                    ? 'border-blue-500 bg-blue-50/20 shadow-md ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-blue-600">
                      Basic Plan
                    </span>
                    {subscription?.plan?.slug === 'basic' && (
                      <span className="text-[10px] font-black uppercase text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">₹149</span>
                    <span className="text-xs text-slate-500 font-semibold">/month</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Ideal for small cafes, chai points, and food outlets.
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Up to 10 QR Tables</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Interactive Digital Menu</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Dish & Category Management</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>QR Standee Generation</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <X className="h-4 w-4 text-slate-300 shrink-0" />
                      <span className="line-through">Smart Analytics</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSubscribing || subscription?.plan?.slug === 'basic'}
                  onClick={() => handleSubscribe('basic')}
                  className={`mt-6 w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                    subscription?.plan?.slug === 'basic'
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-900 hover:bg-slate-800 text-white shadow-md active:scale-95'
                  }`}
                >
                  {isSubscribing && subscribingPlanSlug === 'basic'
                    ? 'Activating...'
                    : subscription?.plan?.slug === 'basic'
                    ? 'Active Plan'
                    : 'Select Basic (₹149)'}
                </button>
              </div>

              {/* PLAN 2: PLUS (₹269 - POPULAR) */}
              <div
                className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between border-2 transition-all relative ${
                  subscription?.plan?.slug === 'plus'
                    ? 'border-orange-500 bg-orange-50/20 shadow-lg ring-2 ring-orange-500/30'
                    : 'border-orange-300 bg-white hover:border-orange-400 shadow-sm'
                }`}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-orange-600 to-amber-500 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-sm">
                  Most Popular
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-orange-600">
                      Plus Plan
                    </span>
                    {subscription?.plan?.slug === 'plus' && (
                      <span className="text-[10px] font-black uppercase text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">₹269</span>
                    <span className="text-xs text-slate-500 font-semibold">/month</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Best for growing dining restaurants and family eateries.
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2 font-bold text-orange-700">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Up to 30 QR Tables</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Food Addons & Portion Variants</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Chef Special & Diet Food Tags</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>QR Standees Print & Preview</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Priority Support</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <X className="h-4 w-4 text-slate-300 shrink-0" />
                      <span className="line-through">Smart Analytics</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSubscribing || subscription?.plan?.slug === 'plus'}
                  onClick={() => handleSubscribe('plus')}
                  className={`mt-6 w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                    subscription?.plan?.slug === 'plus'
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-orange-600 hover:bg-orange-500 text-white shadow-md shadow-orange-500/20 active:scale-95'
                  }`}
                >
                  {isSubscribing && subscribingPlanSlug === 'plus'
                    ? 'Activating...'
                    : subscription?.plan?.slug === 'plus'
                    ? 'Active Plan'
                    : 'Select Plus (₹269)'}
                </button>
              </div>

              {/* PLAN 3: PRO (₹439 - UNLIMITED & SMART ANALYTICS) */}
              <div
                className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between border-2 transition-all relative bg-gradient-to-b from-amber-50/50 to-white ${
                  subscription?.plan?.slug === 'pro'
                    ? 'border-amber-500 shadow-xl ring-2 ring-amber-500/30'
                    : 'border-amber-300 hover:border-amber-400 shadow-md'
                }`}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-900 shadow-sm flex items-center gap-1">
                  <Crown className="h-3 w-3" />
                  <span>Unlimited & AI Analytics</span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-700">
                      Pro Plan
                    </span>
                    {subscription?.plan?.slug === 'pro' && (
                      <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">₹439</span>
                    <span className="text-xs text-slate-500 font-semibold">/month</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    For premier hotels, resorts, & multi-table restaurants.
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2 font-black text-amber-700">
                      <Crown className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>Unlimited QR Tables</span>
                    </div>
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <TrendingUp className="h-4 w-4 text-orange-600 shrink-0" />
                      <span>Smart Analytics Dashboard</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-800">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Monthly Profit Comparison</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-800">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Top-Selling Dishes Ranking</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Custom QR Standee Layouts</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>24/7 Priority Support</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSubscribing || subscription?.plan?.slug === 'pro'}
                  onClick={() => handleSubscribe('pro')}
                  className={`mt-6 w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                    subscription?.plan?.slug === 'pro'
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md shadow-amber-500/20 active:scale-95'
                  }`}
                >
                  {isSubscribing && subscribingPlanSlug === 'pro'
                    ? 'Activating...'
                    : subscription?.plan?.slug === 'pro'
                    ? 'Active Plan'
                    : 'Select Pro (₹439)'}
                </button>
              </div>
            </div>

            {/* Simulated Payment Notice */}
            <div className="pt-2 text-center text-[11px] text-slate-400">
              ⚡ Test Mode Active: Plans activate instantly with simulated billing. Ready for Razorpay and Stripe online payment gateways.
            </div>
          </div>
        </div>
      )}

      {/* QUICK SETTINGS MODAL */}
      {isQuickSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-orange-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Hotel Visibility & Settings
                </h3>
              </div>
              <button
                onClick={() => setIsQuickSettingsOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Public Website Directory Visibility
              </span>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isPubliclyListed ? (
                      <Globe className="h-5 w-5 text-emerald-600 shrink-0" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {isPubliclyListed
                          ? 'Visible to Public Diners'
                          : 'Hidden from Public Directory'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {isPubliclyListed
                          ? 'Listed on homepage and city lists'
                          : 'Only accessible via Table QR code'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isTogglingVisibility}
                    onClick={() => handleToggleVisibility(!isPubliclyListed)}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isPubliclyListed ? 'bg-orange-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
                        isPubliclyListed ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setIsQuickSettingsOpen(false);
                  setActiveTab('settings');
                }}
                className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1"
              >
                <span>Edit Full Hotel Profile</span>
                <ExternalLink className="h-3 w-3" />
              </button>

              <button
                type="button"
                onClick={() => setIsQuickSettingsOpen(false)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-900 text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD FOOD ITEM */}
      {isAddItemOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ChefHat className="h-5 w-5 text-orange-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Add New Dish to Menu
                </h3>
              </div>
              <button
                onClick={() => setIsAddItemOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dish Name *
                </label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  required
                  placeholder="e.g. Paneer Butter Masala"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    required
                    placeholder="e.g. 280"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={newItemCategoryId}
                    onChange={(e) => setNewItemCategoryId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium bg-white focus:border-orange-500 focus:outline-none"
                  >
                    {restaurant.categories.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newItemDescription}
                  onChange={(e) => setNewItemDescription(e.target.value)}
                  placeholder="e.g. Cottage cheese cubes cooked in rich cashew and tomato gravy"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Food Photo URL (Optional)
                </label>
                <input
                  type="url"
                  value={newItemImage}
                  onChange={(e) => setNewItemImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setNewItemIsVeg(!newItemIsVeg)}
                  className={`p-2 rounded-xl border text-xs font-bold transition-all ${
                    newItemIsVeg
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-red-600 bg-red-50 text-red-800'
                  }`}
                >
                  {newItemIsVeg ? '🌱 Pure Veg' : '🍗 Non-Veg'}
                </button>

                <button
                  type="button"
                  onClick={() => setNewItemIsSpecial(!newItemIsSpecial)}
                  className={`p-2 rounded-xl border text-xs font-bold transition-all ${
                    newItemIsSpecial
                      ? 'border-amber-500 bg-amber-50 text-amber-800 ring-1 ring-amber-400'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Sparkles className="inline h-3 w-3 mr-1" />
                  Special
                </button>

                <button
                  type="button"
                  onClick={() => setNewItemIsDiet(!newItemIsDiet)}
                  className={`p-2 rounded-xl border text-xs font-bold transition-all ${
                    newItemIsDiet
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-amber-400'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Salad className="inline h-3 w-3 mr-1" />
                  Diet
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddItemOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingItem}
                  className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-orange-600 hover:bg-orange-500 rounded-xl shadow-md"
                >
                  {isSubmittingItem ? 'Adding Dish...' : 'Save & Publish Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD TABLE */}
      {isAddTableOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-sm rounded-3xl bg-white shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-slate-900">
                Generate New Table QR
              </h3>
              <button
                onClick={() => setIsAddTableOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddTable} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Table Number / Identifier *
                </label>
                <input
                  type="text"
                  value={newTableNumber}
                  onChange={(e) => setNewTableNumber(e.target.value)}
                  required
                  placeholder="e.g. 6 or Rooftop-1"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Seating Capacity (Guests)
                </label>
                <select
                  value={newTableCapacity}
                  onChange={(e) => setNewTableCapacity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm font-medium bg-white focus:border-orange-500 focus:outline-none"
                >
                  <option value="2">2 Guests (Small Table)</option>
                  <option value="4">4 Guests (Standard Table)</option>
                  <option value="6">6 Guests (Family Table)</option>
                  <option value="8">8+ Guests (Party Table)</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddTableOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTable}
                  className="px-4 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-500 rounded-xl shadow-md"
                >
                  {isSubmittingTable ? 'Generating...' : 'Generate QR Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QR STANDEE PREVIEW & PRINT */}
      {previewQrTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-sm rounded-3xl bg-white shadow-2xl p-6 text-center space-y-4">
            <button
              onClick={() => setPreviewQrTable(null)}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Print Card Standee */}
            <div className="rounded-2xl border-2 border-orange-500 bg-gradient-to-b from-orange-50 via-white to-white p-6 shadow-md flex flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white mb-2 shadow-md">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <h4 className="text-base font-black text-slate-900">{restaurant.name}</h4>
              <p className="text-[10px] text-slate-500 font-semibold mb-3">
                Scan for Digital Menu & Table Details
              </p>

              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  previewQrTable.qrCodeUrl ||
                    `http://localhost:3000/hotel/${restaurant.slug}?table=${previewQrTable.tableNumber}`
                )}`}
                alt="Table QR"
                className="h-36 w-36 object-contain bg-white p-1 rounded-xl shadow-sm border border-slate-200"
              />

              <div className="mt-3 rounded-full bg-slate-900 px-4 py-1 text-xs font-black text-white uppercase tracking-wider">
                Table #{previewQrTable.tableNumber}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Powered by OrderQR Multi-City SaaS
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>Print Table Standee</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

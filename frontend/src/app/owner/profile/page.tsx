'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Landmark,
  Image as ImageIcon,
  Save,
  ArrowLeft,
  Sparkles,
  Clock,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Users,
  UtensilsCrossed,
  CreditCard,
  Check,
  AlertTriangle,
  BadgeCheck,
} from 'lucide-react';
import { fetchOwnerProfile, updateOwnerFullProfile, submitKycVerification } from '../../../lib/api';

export default function OwnerProfilePage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifyingKyc, setVerifyingKyc] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'kyc' | 'bank' | 'branding'>('details');
  const [isOnboarding, setIsOnboarding] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form State
  const [form, setForm] = useState({
    // Basic Info
    restaurantId: '',
    name: '',
    description: '',
    phone: '',
    email: '',
    address: '',
    landmark: '',
    cityName: 'Ahmedabad',
    postalCode: '',
    cuisineTypes: '',
    diningType: 'Casual Dining',
    seatingCapacity: 40,
    openingHours: '11:00 AM - 11:30 PM',
    isOpen: true,
    isPubliclyListed: true,
    logo: '',
    coverImage: '',
    // KYC Documentation
    legalEntityName: '',
    fssaiNumber: '',
    fssaiDocUrl: '',
    panNumber: '',
    panDocUrl: '',
    gstNumber: '',
    gstDocUrl: '',
    kycStatus: 'PENDING',
    isKycVerified: false,
    kycSubmittedAt: null as string | null,
    // Bank & Settlement
    bankName: '',
    bankAccountName: '',
    bankAccountNumber: '',
    confirmAccountNumber: '',
    bankIfscCode: '',
    upiId: '',
    // Owner Info
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    slug: '',
  });

  const [completion, setCompletion] = useState<{
    percentage: number;
    completedCount: number;
    totalCount: number;
    isComplete: boolean;
    checklist: Array<{ id: string; label: string; done: boolean; required: boolean }>;
    missingFields: string[];
  }>({
    percentage: 0,
    completedCount: 0,
    totalCount: 10,
    isComplete: false,
    checklist: [],
    missingFields: [],
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('onboarding') === 'true') {
        setIsOnboarding(true);
      }
    }
    const savedToken = localStorage.getItem('orderqr_token') || localStorage.getItem('token');
    if (!savedToken) {
      router.push('/auth?mode=login');
      return;
    }
    setToken(savedToken);
    loadProfile(savedToken);
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const loadProfile = async (authToken: string) => {
    try {
      setLoading(true);
      const res = await fetchOwnerProfile(authToken);
      if (res.success && res.restaurant) {
        const r = res.restaurant;
        const u = res.user;

        setForm({
          restaurantId: r.id || '',
          name: r.name || '',
          description: r.description || '',
          phone: r.phone || '',
          email: r.email || '',
          address: r.address || '',
          landmark: r.landmark || '',
          cityName: r.cityName || 'Ahmedabad',
          postalCode: r.postalCode || '',
          cuisineTypes: r.cuisineTypes || 'Multi-Cuisine',
          diningType: r.diningType || 'Casual Dining',
          seatingCapacity: r.seatingCapacity || 40,
          openingHours: r.openingHours || '11:00 AM - 11:30 PM',
          isOpen: r.isOpen !== undefined ? r.isOpen : true,
          isPubliclyListed: r.isPubliclyListed !== undefined ? r.isPubliclyListed : true,
          logo: r.logo || '',
          coverImage: r.coverImage || '',
          legalEntityName: r.legalEntityName || '',
          fssaiNumber: r.fssaiNumber || '',
          fssaiDocUrl: r.fssaiDocUrl || '',
          panNumber: r.panNumber || '',
          panDocUrl: r.panDocUrl || '',
          gstNumber: r.gstNumber || '',
          gstDocUrl: r.gstDocUrl || '',
          kycStatus: r.kycStatus || 'PENDING',
          isKycVerified: Boolean(r.isKycVerified),
          kycSubmittedAt: r.kycSubmittedAt || null,
          bankName: r.bankName || '',
          bankAccountName: r.bankAccountName || '',
          bankAccountNumber: r.bankAccountNumber || '',
          confirmAccountNumber: r.bankAccountNumber || '',
          bankIfscCode: r.bankIfscCode || '',
          upiId: r.upiId || '',
          ownerName: u?.name || '',
          ownerPhone: u?.phone || '',
          ownerEmail: u?.email || '',
          slug: r.slug || '',
        });

        if (res.completion) {
          setCompletion(res.completion);
        }
      }
    } catch (err: any) {
      console.error('Failed to load profile:', err);
      showToast(err.message || 'Failed to load profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!token) return;

    if (form.bankAccountNumber && form.confirmAccountNumber && form.bankAccountNumber !== form.confirmAccountNumber) {
      showToast('Bank Account Number and confirmation do not match', 'error');
      return;
    }

    try {
      setSaving(true);
      const res = await updateOwnerFullProfile(token, {
        restaurantId: form.restaurantId,
        name: form.name,
        description: form.description,
        phone: form.phone,
        email: form.email,
        address: form.address,
        landmark: form.landmark,
        cityName: form.cityName,
        postalCode: form.postalCode,
        cuisineTypes: form.cuisineTypes,
        diningType: form.diningType,
        seatingCapacity: Number(form.seatingCapacity),
        openingHours: form.openingHours,
        logo: form.logo,
        coverImage: form.coverImage,
        isOpen: form.isOpen,
        isPubliclyListed: form.isPubliclyListed,
        bankName: form.bankName,
        bankAccountName: form.bankAccountName,
        bankAccountNumber: form.bankAccountNumber,
        bankIfscCode: form.bankIfscCode,
        upiId: form.upiId,
        legalEntityName: form.legalEntityName,
        fssaiNumber: form.fssaiNumber,
        fssaiDocUrl: form.fssaiDocUrl,
        gstNumber: form.gstNumber,
        gstDocUrl: form.gstDocUrl,
        panNumber: form.panNumber,
        panDocUrl: form.panDocUrl,
        ownerName: form.ownerName,
        ownerPhone: form.ownerPhone,
      });

      if (res.success) {
        showToast('Hotel profile saved successfully!');
        if (res.completion) {
          setCompletion(res.completion);
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitKyc = async () => {
    if (!token) return;

    if (!form.legalEntityName.trim()) {
      showToast('Please enter registered legal business entity name', 'error');
      return;
    }

    const cleanFssai = form.fssaiNumber.replace(/\D/g, '');
    if (cleanFssai.length !== 14) {
      showToast('FSSAI Food License number must be exactly 14 digits', 'error');
      return;
    }

    const cleanPan = form.panNumber.trim().toUpperCase();
    if (cleanPan.length !== 10) {
      showToast('PAN must be exactly 10 alphanumeric characters', 'error');
      return;
    }

    try {
      setVerifyingKyc(true);
      const res = await submitKycVerification(token, {
        restaurantId: form.restaurantId,
        legalEntityName: form.legalEntityName,
        fssaiNumber: cleanFssai,
        panNumber: cleanPan,
        gstNumber: form.gstNumber,
        fssaiDocUrl: form.fssaiDocUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80',
        panDocUrl: form.panDocUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80',
        gstDocUrl: form.gstDocUrl || undefined,
      });

      if (res.success) {
        showToast('Documentation verified successfully! Verified Partner Badge unlocked.');
        setForm((prev) => ({
          ...prev,
          kycStatus: 'VERIFIED',
          isKycVerified: true,
          fssaiNumber: cleanFssai,
          panNumber: cleanPan,
          kycSubmittedAt: new Date().toISOString(),
        }));
        if (res.completion) {
          setCompletion(res.completion);
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to verify documentation', 'error');
    } finally {
      setVerifyingKyc(false);
    }
  };

  const fillSampleKyc = () => {
    setForm((prev) => ({
      ...prev,
      legalEntityName: prev.legalEntityName || `${prev.name || 'Jay Gopal'} Hospitality & Foods Pvt Ltd`,
      fssaiNumber: '10019021004567',
      panNumber: 'AAACT1234F',
      gstNumber: '24AAACT1234F1Z5',
      fssaiDocUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80',
      panDocUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80',
    }));
    showToast('Sample government documents & numbers populated. Click Verify Now to activate!');
  };

  const fillSampleBank = () => {
    setForm((prev) => ({
      ...prev,
      bankName: 'HDFC Bank',
      bankAccountName: prev.legalEntityName || prev.name || 'Jay Gopal Restaurant',
      bankAccountNumber: '50200087654321',
      confirmAccountNumber: '50200087654321',
      bankIfscCode: 'HDFC0001234',
      upiId: `${prev.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'hotel'}@okhdfcbank`,
    }));
    showToast('Sample bank details populated. Click Save All Changes to confirm.');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-600 font-medium text-base">Loading hotel profile & verification details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-xl text-white text-sm font-medium transition-all animate-bounce ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/owner/dashboard"
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
            <div className="h-5 w-px bg-slate-200" />
            <h1 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>{form.name || 'Hotel Profile'}</span>
              {form.isKycVerified ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Partner
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                  <Clock className="w-3.5 h-3.5" />
                  KYC Pending
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {form.slug && (
              <a
                href={`/hotel/${form.slug}`}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg text-slate-600 hover:text-orange-600 border border-slate-200 hover:border-orange-300 bg-white transition-colors"
              >
                <span>Live Menu</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              onClick={() => handleSaveProfile()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Onboarding Welcome Callout */}
        {isOnboarding && (
          <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 rounded-2xl p-5 text-white shadow-md flex items-start gap-4">
            <div className="p-3 bg-white/20 rounded-xl shrink-0 mt-0.5">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-white">
                Welcome to OrderQR! Complete Your Hotel Profile & Verification
              </h3>
              <p className="text-xs sm:text-sm text-orange-100 mt-1">
                Please complete your hotel dining operations, address, and submit your 14-digit FSSAI food license & business PAN to activate live ordering and unlock your Verified Partner Badge.
              </p>
            </div>
          </div>
        )}

        {/* Profile Completion Card */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" />
                <h2 className="text-lg font-bold text-slate-900">Hotel Profile & KYC Completion</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Complete all 10 hotel business details and government document verifications to earn the Verified Partner Badge.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-black text-slate-900">{completion.percentage}%</div>
                <div className="text-xs text-slate-500 font-medium">
                  {completion.completedCount} of {completion.totalCount} completed
                </div>
              </div>

              <div className="w-16 h-16 relative flex items-center justify-center">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle cx="32" cy="32" r="26" stroke="#f1f5f9" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke={completion.percentage === 100 ? '#10b981' : '#f97316'}
                    strokeWidth="6"
                    strokeDasharray={163.3}
                    strokeDashoffset={163.3 - (163.3 * completion.percentage) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-700"
                  />
                </svg>
                <span className="absolute text-xs font-bold text-slate-700">
                  {completion.percentage}%
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  completion.percentage === 100
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500'
                }`}
                style={{ width: `${completion.percentage}%` }}
              />
            </div>
          </div>

          {/* Missing Fields Pill Tags */}
          {completion.missingFields && completion.missingFields.length > 0 && (
            <div className="mt-4 pt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Pending Actions:
              </span>
              {completion.missingFields.map((field, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md bg-amber-50 text-amber-900 border border-amber-200"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  {field}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'details'
                ? 'border-orange-500 text-orange-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Hotel & Operations</span>
          </button>

          <button
            onClick={() => setActiveTab('kyc')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'kyc'
                ? 'border-orange-500 text-orange-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>KYC & Documentation</span>
            {form.isKycVerified ? (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-amber-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('bank')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'bank'
                ? 'border-orange-500 text-orange-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Bank & Settlements</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'branding'
                ? 'border-orange-500 text-orange-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Branding & Visibility</span>
          </button>
        </div>

        {/* Tab 1: Hotel & Operations */}
        {activeTab === 'details' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-orange-500" />
                Hotel Profile & Operational Details
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                These details are shown to diners on your digital QR menu and the public discovery directory.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Hotel / Restaurant Display Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleInputChange}
                  placeholder="e.g. The Grand Thakar"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Dining Style / Restaurant Format *
                </label>
                <select
                  name="diningType"
                  value={form.diningType}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                >
                  <option value="Casual Dining">Casual Dining</option>
                  <option value="Fine Dining">Fine Dining</option>
                  <option value="Cafe & Bistro">Cafe & Bistro</option>
                  <option value="Quick Service / QSR">Quick Service / QSR</option>
                  <option value="Rooftop & Lounge">Rooftop & Lounge</option>
                  <option value="Hotel Restaurant">Hotel Restaurant</option>
                  <option value="Cloud Kitchen / Takeaway">Cloud Kitchen / Takeaway</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Total Seating Capacity (Seats) *
                </label>
                <input
                  type="number"
                  name="seatingCapacity"
                  value={form.seatingCapacity}
                  onChange={handleInputChange}
                  min={1}
                  max={1000}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Operating Hours *
                </label>
                <input
                  type="text"
                  name="openingHours"
                  value={form.openingHours}
                  onChange={handleInputChange}
                  placeholder="e.g. 11:00 AM - 11:30 PM"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Cuisines Offered * (comma separated)
                </label>
                <input
                  type="text"
                  name="cuisineTypes"
                  value={form.cuisineTypes}
                  onChange={handleInputChange}
                  placeholder="e.g. Gujarati, North Indian, Kathiyawadi, Continental, Fast Food"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  About & Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Describe your restaurant specialty, ambiance, and food story..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500" />
                Location & Contact Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Official Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    placeholder="contact@restaurant.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Physical Street Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleInputChange}
                    placeholder="Building No, Street Name, Area"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Prominent Landmark
                  </label>
                  <input
                    type="text"
                    name="landmark"
                    value={form.landmark}
                    onChange={handleInputChange}
                    placeholder="Near Ashram Road / Opposite Mall"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      City *
                    </label>
                    <select
                      name="cityName"
                      value={form.cityName}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                    >
                      <option value="Ahmedabad">Ahmedabad</option>
                      <option value="Pune">Pune</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Bangalore">Bangalore</option>
                      <option value="Rajkot">Rajkot</option>
                      <option value="Surat">Surat</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Postal Code / PIN *
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      value={form.postalCode}
                      onChange={handleInputChange}
                      placeholder="e.g. 380009"
                      maxLength={6}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => handleSaveProfile()}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Hotel Details'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: KYC & Documentation */}
        {activeTab === 'kyc' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            {/* Status Banner */}
            {form.isKycVerified ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3.5">
                <div className="p-2 bg-emerald-100 rounded-lg text-emerald-700">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                    Official Verified Partner Hotel
                    <span className="text-xs bg-emerald-200 text-emerald-900 font-semibold px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  </h4>
                  <p className="text-xs sm:text-sm text-emerald-800 mt-1">
                    Your FSSAI food license, registered business entity, and tax documents are officially verified. Your diners will see the verified trust badge on your digital menus.
                  </p>
                  {form.kycSubmittedAt && (
                    <div className="text-xs text-emerald-700 mt-2 font-medium">
                      Verified On: {new Date(form.kycSubmittedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-700 mt-0.5">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-amber-950">Action Required: Business KYC Verification</h4>
                    <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                      Enter your 14-digit FSSAI license and PAN details to unlock the Verified Partner Badge.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fillSampleKyc}
                  className="text-xs font-semibold text-amber-900 bg-amber-200 hover:bg-amber-300 px-3 py-1.5 rounded-lg border border-amber-300 whitespace-nowrap transition-colors"
                >
                  Fill Sample Verification Data
                </button>
              </div>
            )}

            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-500" />
                Government Business Identifiers & Licenses
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Food Safety and Standards Authority of India (FSSAI) compliance is mandatory for all Indian food businesses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Registered Legal Business Entity Name *
                </label>
                <input
                  type="text"
                  name="legalEntityName"
                  value={form.legalEntityName}
                  onChange={handleInputChange}
                  placeholder="e.g. Jay Gopal Hospitality Private Limited / LLP"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
                <p className="text-xs text-slate-500 mt-1">Name exactly as registered on FSSAI license or GSTIN certificate.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  FSSAI Food License Number * (14 Digits)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="fssaiNumber"
                    value={form.fssaiNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. 10019021004567"
                    maxLength={14}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium"
                  />
                  {form.fssaiNumber.replace(/\D/g, '').length === 14 && (
                    <span className="absolute right-3 top-2.5 text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {form.fssaiNumber.replace(/\D/g, '').length}/14 digits entered
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Permanent Account Number (PAN) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="panNumber"
                    value={form.panNumber}
                    onChange={(e) => setForm((p) => ({ ...p, panNumber: e.target.value.toUpperCase() }))}
                    placeholder="e.g. AAACT1234F"
                    maxLength={10}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium uppercase"
                  />
                  {form.panNumber.trim().length === 10 && (
                    <span className="absolute right-3 top-2.5 text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">Business PAN or Proprietor PAN (10 characters)</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  GSTIN (Optional / For Tax Invoices)
                </label>
                <input
                  type="text"
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))}
                  placeholder="e.g. 24AAACT1234F1Z5"
                  maxLength={15}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  FSSAI Certificate Document URL
                </label>
                <input
                  type="text"
                  name="fssaiDocUrl"
                  value={form.fssaiDocUrl}
                  onChange={handleInputChange}
                  placeholder="https://... (or click sample to simulate)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Verification checks validity of FSSAI 14-digit format and business PAN structure.
              </span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveProfile()}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Save Draft
                </button>

                <button
                  type="button"
                  onClick={handleSubmitKyc}
                  disabled={verifyingKyc}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-6 py-2 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{verifyingKyc ? 'Verifying...' : 'Submit & Verify Now'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Bank & Settlement Details */}
        {activeTab === 'bank' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-orange-500" />
                  Bank Account & Payout Settlements
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Configure the bank account or UPI ID where customer QR order payments are automatically transferred.
                </p>
              </div>

              <button
                type="button"
                onClick={fillSampleBank}
                className="text-xs font-semibold text-blue-900 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-lg border border-blue-200 whitespace-nowrap transition-colors self-start sm:self-auto"
              >
                Fill Sample Bank Data
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs sm:text-sm text-blue-900">
                Direct settlement payout support: Funds received from dining customers paying through UPI / NetBanking / Cards are settled directly into this verified hotel account.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Bank Name *
                </label>
                <select
                  name="bankName"
                  value={form.bankName}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                >
                  <option value="">Select Primary Bank</option>
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  <option value="Bank of Baroda">Bank of Baroda</option>
                  <option value="Punjab National Bank">Punjab National Bank</option>
                  <option value="IndusInd Bank">IndusInd Bank</option>
                  <option value="Other Commercial Bank">Other Commercial Bank</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Beneficiary / Account Holder Name *
                </label>
                <input
                  type="text"
                  name="bankAccountName"
                  value={form.bankAccountName}
                  onChange={handleInputChange}
                  placeholder="e.g. The Grand Thakar or Vikram Patel"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Account Number *
                </label>
                <input
                  type="password"
                  name="bankAccountNumber"
                  value={form.bankAccountNumber}
                  onChange={handleInputChange}
                  placeholder="Enter account number"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirm Account Number *
                </label>
                <input
                  type="text"
                  name="confirmAccountNumber"
                  value={form.confirmAccountNumber}
                  onChange={handleInputChange}
                  placeholder="Re-enter account number"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  IFSC Code * (11 Characters)
                </label>
                <input
                  type="text"
                  name="bankIfscCode"
                  value={form.bankIfscCode}
                  onChange={(e) => setForm((p) => ({ ...p, bankIfscCode: e.target.value.toUpperCase() }))}
                  placeholder="e.g. HDFC0001234"
                  maxLength={11}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Primary Business UPI ID (Optional / Fast QR)
                </label>
                <input
                  type="text"
                  name="upiId"
                  value={form.upiId}
                  onChange={handleInputChange}
                  placeholder="e.g. grandthakar@okhdfcbank"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono font-medium"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleSaveProfile()}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Bank Details'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 4: Branding & Display */}
        {activeTab === 'branding' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-orange-500" />
                Hotel Branding & Visibility Settings
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Customize your visual presence, menu banners, and directory visibility.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Hotel Logo Image URL
                </label>
                <input
                  type="text"
                  name="logo"
                  value={form.logo}
                  onChange={handleInputChange}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
                <div className="mt-3 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
                    {form.logo ? (
                      <img src={form.logo} alt="Logo Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                  <span className="text-xs text-slate-500">Logo preview (Square 1:1 recommended)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Cover Showcase Banner URL
                </label>
                <input
                  type="text"
                  name="coverImage"
                  value={form.coverImage}
                  onChange={handleInputChange}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium"
                />
                <div className="mt-3">
                  <div className="w-full h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
                    {form.coverImage ? (
                      <img src={form.coverImage} alt="Banner Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 pt-4 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Show on Public Website Directory</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      When enabled, your hotel and menu are publicly discoverable on the main website search & city pages.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    name="isPubliclyListed"
                    checked={form.isPubliclyListed}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-orange-600 rounded border-slate-300 focus:ring-orange-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Ordering & Dine-in Active</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Accept orders from table QR codes in real-time. Turn off during off-hours or maintenance.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    name="isOpen"
                    checked={form.isOpen}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-orange-600 rounded border-slate-300 focus:ring-orange-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleSaveProfile()}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Branding'}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

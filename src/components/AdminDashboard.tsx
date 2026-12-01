import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu as MenuIcon,
  Tag,
  User as UserIcon,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCafeData } from '../context/CafeDataContext';
import { ASSET_IMAGES } from '../data/defaultMenu';
import type { AdminTab } from '../types/cafe';
import { BrandLogo } from './BrandLogo';
import { ResilientImage } from './ResilientImage';
import { BannersManagerPanel } from './admin/BannersManagerPanel';
import { ContactManagerPanel } from './admin/ContactManagerPanel';
import { MenuManagerPanel } from './admin/MenuManagerPanel';
import { OffersManagerPanel } from './admin/OffersManagerPanel';

interface AdminDashboardProps {
  onBackToStorefront: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof UtensilsCrossed }[] = [
  { id: 'menu', label: 'المنيو والأسعار', icon: UtensilsCrossed },
  { id: 'offers', label: 'العروض الخاصة', icon: Tag },
  { id: 'banners', label: 'البنرات والصور', icon: ImageIcon },
  { id: 'contact', label: 'التواصل والعنوان', icon: MapPin },
];

export function AdminDashboard({ onBackToStorefront }: AdminDashboardProps) {
  const {
    user,
    authReady,
    canManage,
    authError,
    clearAuthError,
    signInAdmin,
    signOutAdmin,
  } = useCafeData();

  const [activeTab, setActiveTab] = useState<AdminTab>('menu');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const formattedArabicDate = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearAuthError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setValidationError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (!password) {
      setValidationError('يرجى إدخال كلمة المرور.');
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(trimmedEmail, password);
    } finally {
      setSubmitting(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6ECE0] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <BrandLogo variant="stacked" light={false} />
          <p className="text-sm font-semibold text-[#5E412D]">جارٍ التحقق من جلسة المدير...</p>
        </div>
      </div>
    );
  }

  if (!canManage) {
    const displayedError = validationError || authError;

    return (
      <div className="min-h-screen bg-[#F6ECE0] text-[#26160E] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-[#FBF5EE] border border-[#E2CCB3] rounded-3xl overflow-hidden shadow-xl">
          <div className="bg-[#26150E] px-8 py-8 text-center">
            <BrandLogo variant="stacked" light />
            <p className="mt-3 text-sm text-[#E5C399] font-semibold">
              لوحة تحكم مدير كافيه بساطة
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} noValidate autoComplete="off" className="p-7 space-y-5">
            <div className="text-center">
              <h1 className="text-xl font-extrabold text-[#26160E]">تسجيل دخول المدير</h1>
              <p className="text-sm text-[#6B4E3B] mt-1">
                أدخل البريد الإلكتروني وكلمة المرور للدخول مباشرة إلى لوحة التحكم.
              </p>
            </div>

            {displayedError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold leading-relaxed"
              >
                {displayedError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail
                    className="h-4 w-4 text-[#8A6952] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-email"
                    name="basata_mgr_email"
                    type="email"
                    dir="ltr"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="أدخل البريد الإلكتروني"
                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-left text-[#26160E] placeholder:text-right placeholder:text-[#A48B76] focus:outline-none focus:border-[#26150E]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock
                    className="h-4 w-4 text-[#8A6952] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    name="basata_mgr_pass"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="أدخل كلمة المرور"
                    className="w-full pr-10 pl-10 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-left text-[#26160E] placeholder:text-right placeholder:text-[#A48B76] focus:outline-none focus:border-[#26150E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7D5E48] hover:text-[#26160E] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-[#26150E] text-[#FAF3EA] font-bold text-sm hover:bg-[#3B2216] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>

            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-full py-2 text-xs font-bold text-[#6B4E3B] hover:text-[#26160E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>العودة إلى موقع المنيو</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6ECE0] text-[#26160E] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Right Espresso Sidebar — Faithfully styled after Image 3 */}
      <aside
        aria-label="قائمة لوحة التحكم"
        className={`fixed lg:sticky top-0 right-0 z-50 h-screen w-68 bg-[#26150E] text-[#FAF3EA] flex flex-col justify-between shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 flex flex-col gap-7">
          {/* Logo Header */}
          <div className="flex items-center justify-between lg:justify-center">
            <BrandLogo variant="stacked" light />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="إغلاق القائمة الجانبية"
              className="lg:hidden p-2 rounded-lg text-[#E5C399] hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Items — Focused exclusively on the 6 requested management responsibilities */}
          <nav className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#F3D5B0] text-[#24130B] shadow-sm'
                      : 'text-[#EAD8C5] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Espresso Coffee Visual + Sign Out matching Image 3 */}
        <div className="relative overflow-hidden">
          <div className="px-6 pb-4 relative z-10 space-y-2.5">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B2316] border border-[#5B3B28] text-[#F5E4CF] text-xs font-bold hover:bg-[#4C2E1E] transition-colors cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>معاينة موقع المنيو</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void signOutAdmin();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#6E4D35] text-[#EAD8C5] text-xs font-bold hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </button>
          </div>

          <div className="h-28 relative opacity-85">
            <ResilientImage
              src={ASSET_IMAGES.hero}
              alt=""
              className="w-full h-full object-cover object-bottom"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#26150E] via-[#26150E]/40 to-transparent"
            />
          </div>
        </div>
      </aside>

      {/* Main Warm Parchment Workspace — Strictly NO profit chart & NO sales KPI cards */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar matching Image 3 warm greeting header */}
        <header className="sticky top-0 z-30 bg-[#F6ECE0]/95 backdrop-blur-md border-b border-[#E5D3BD] px-4 sm:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح قائمة لوحة التحكم"
              className="lg:hidden p-2 rounded-xl bg-[#EFE2D1] text-[#26160E]"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <div className="w-10 h-10 rounded-full bg-[#EAD5BC] text-[#26150E] flex items-center justify-center shrink-0">
              <UserIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold text-[#26160E] truncate">
                مرحباً، {user?.displayName || 'مدير الكافيه'}
              </p>
              <p className="text-xs text-[#7D5E48] truncate" dir="ltr">
                {user?.email ?? ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FBF5EE] border border-[#E2CCB3] text-xs font-bold text-[#4C3424] whitespace-nowrap">
              <Calendar className="h-4 w-4 text-[#8B4F1F]" aria-hidden="true" />
              <span>{formattedArabicDate}</span>
            </div>
          </div>
        </header>

        {/* Active Panel Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'menu' && <MenuManagerPanel />}
          {activeTab === 'offers' && <OffersManagerPanel />}
          {activeTab === 'banners' && <BannersManagerPanel />}
          {activeTab === 'contact' && <ContactManagerPanel />}
        </main>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Coffee,
  Facebook,
  Home,
  Instagram,
  MapPin,
  Menu as MenuIcon,
  Phone,
  Search,
  Smile,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCafeData } from '../context/CafeDataContext';
import { CATEGORY_LIST } from '../data/defaultMenu';
import type { MenuCategory } from '../types/cafe';
import {
  CATEGORY_LABELS,
  countItemsByCategory,
  filterMenuItems,
  formatItemCountAr,
  formatPriceEgp,
  getActiveOffers,
  getFeaturedItems,
} from '../utils/menuLogic';
import { BrandLogo } from './BrandLogo';
import { ResilientImage } from './ResilientImage';

interface StorefrontProps {
  onOpenAdmin: () => void;
}

export function Storefront({ onOpenAdmin }: StorefrontProps) {
  const { menuItems, offers, banners, contactInfo, loading } = useCafeData();

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [offersModalOpen, setOffersModalOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const categoryCounts = useMemo(() => countItemsByCategory(menuItems), [menuItems]);
  const filteredItems = useMemo(
    () => filterMenuItems(menuItems, selectedCategory, searchQuery),
    [menuItems, selectedCategory, searchQuery]
  );
  const featuredItems = useMemo(() => getFeaturedItems(menuItems, 3), [menuItems]);
  const activeOffers = useMemo(() => getActiveOffers(offers), [offers]);
  const primaryOffer = activeOffers[0] ?? null;

  // Categories that actually have items (always show the 3 core Basata categories + cold_drinks if items exist)
  const visibleCategories = useMemo(() => {
    return CATEGORY_LIST.filter(
      (cat) => cat.id !== 'cold_drinks' || categoryCounts.cold_drinks > 0
    );
  }, [categoryCounts]);

  const handleCategoryCardClick = (catId: MenuCategory | 'all') => {
    setSelectedCategory(catId);
    const el = document.getElementById('menu-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6EDE1] text-[#26160E] flex flex-col">
      {/* Top Navigation Bar — 3-Zone Contract matching Image 2 dark espresso header */}
      <header className="sticky top-0 z-40 bg-[#1B100A]/95 backdrop-blur-md border-b border-[#3A2418]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Lockup */}
          <a
            href="#hero"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C399] rounded-lg"
            aria-label="كافيه بساطة - الرئيسية"
          >
            <BrandLogo variant="horizontal" light />
          </a>

          {/* Zone 2: 5 clean single-line Arabic nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#EBD9C6]"
          >
            <a
              href="#hero"
              className="hover:text-[#E5C399] transition-colors whitespace-nowrap shrink-0"
            >
              الرئيسية
            </a>
            <a
              href="#menu-section"
              className="hover:text-[#E5C399] transition-colors whitespace-nowrap shrink-0"
            >
              المنيو
            </a>
            <a
              href="#offers-section"
              className="hover:text-[#E5C399] transition-colors whitespace-nowrap shrink-0"
            >
              العروض
            </a>
            <a
              href="#gallery-section"
              className="hover:text-[#E5C399] transition-colors whitespace-nowrap shrink-0"
            >
              معرض الصور
            </a>
            <a
              href="#contact-section"
              className="hover:text-[#E5C399] transition-colors whitespace-nowrap shrink-0"
            >
              تواصل معنا
            </a>
          </nav>

          {/* Zone 3: Circular Home action matching Image 2 + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#hero"
              aria-label="العودة إلى الرئيسية"
              className="w-10 h-10 rounded-full bg-[#2E1A11] border border-[#6E4D35] text-[#F5E4CF] flex items-center justify-center hover:bg-[#E5C399] hover:text-[#23140D] hover:border-[#E5C399] transition-colors shrink-0"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#F5E4CF] hover:bg-[#2E1A11] transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="القائمة للموبايل"
            className="md:hidden bg-[#23140D] border-t border-[#3A2418] px-4 py-3 flex flex-col gap-1"
          >
            {[
              { href: '#hero', label: 'الرئيسية' },
              { href: '#about-section', label: 'عن بساطة' },
              { href: '#menu-section', label: 'المنيو' },
              { href: '#offers-section', label: 'العروض' },
              { href: '#gallery-section', label: 'معرض الصور' },
              { href: '#contact-section', label: 'تواصل معنا' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#F5E4CF] hover:bg-[#3A2418]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* 1. HERO SECTION — Matches Image 2 dramatic coffee house banner */}
        <section
          id="hero"
          className="relative overflow-hidden bg-[#1A0F0A] min-h-[460px] sm:min-h-[540px] flex items-center"
        >
          <ResilientImage
            src={banners.heroImageUrl}
            alt="واجهة كافيه بساطة"
            className="absolute inset-0 w-full h-full object-cover object-[center_44%]"
          />
          {/* Rich espresso gradient scrim for crisp RTL Arabic readability while showcasing the facade */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#140A06]/90 via-[#180D08]/62 to-[#180D08]/35"
          />

          <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Right side in RTL: Headline & Primary CTA */}
              <div className="lg:col-span-7 text-right">
                <h1 className="text-4xl sm:text-6xl font-extrabold text-[#FAF3EA] leading-tight [text-wrap:balance]">
                  {banners.heroTitle}
                </h1>
                <p className="mt-3 text-2xl sm:text-4xl font-bold text-[#F3D7B3] leading-snug [text-wrap:balance]">
                  {banners.heroSubtitle}
                </p>

                {/* Caramel brush underline accent echoing Image 2 */}
                <div className="mt-3 h-1 w-44 rounded-full bg-gradient-to-l from-[#E5C399] to-transparent" />

                <p className="mt-5 text-sm sm:text-base text-[#E7D5C1] max-w-xl leading-relaxed">
                  اكتشف قائمة مشروبات {contactInfo.cafeName} المحضرة بعناية يومياً من أجود حبوب البن المحمص والكابتشينو الغني والمشروبات الساخنة الأصيلة.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#menu-section"
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#E5C399] text-[#23140D] font-bold text-base shadow-lg hover:bg-[#F0D5B2] transition-colors whitespace-nowrap shrink-0"
                  >
                    <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                    <span>استعرض المنيو</span>
                  </a>
                  <a
                    href="#offers-section"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#E5C399]/50 text-[#FAF3EA] font-semibold text-sm hover:bg-[#FAF3EA]/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>عروض بساطة</span>
                  </a>
                </div>
              </div>

              {/* Left side in RTL: Compact upper-aligned BASATA sign keeping the hero espresso cup unobstructed */}
              <div className="hidden lg:flex lg:col-span-5 justify-end pt-1">
                <div className="bg-[#F6EDE1]/92 backdrop-blur-sm text-[#24130B] rounded-2xl px-8 py-6 shadow-2xl border border-[#DFC7A9] transform -rotate-1 max-w-[260px]">
                  <BrandLogo variant="stacked" light={false} />
                  <div className="mt-3 pt-2.5 border-t border-[#D8C0A2] text-center">
                    <p className="text-[11px] font-semibold text-[#5E412D] leading-snug">
                      {contactInfo.workingHours}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT SECTION ("عن بساطة") — Matches Image 2 warm cream section */}
        <section
          id="about-section"
          className="relative py-16 sm:py-20 bg-[#F6EDE1] border-b border-[#E5D3BD]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* 3 Warm Circular Highlights (Right in RTL) */}
              <div className="lg:col-span-4 grid grid-cols-3 gap-4 text-center">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#EAD5BC] text-[#3B2214] flex items-center justify-center shadow-sm">
                    <Smile className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#26160E] leading-snug">
                    أجواء مريحة
                    <br />
                    وممتعة
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#EAD5BC] text-[#3B2214] flex items-center justify-center shadow-sm">
                    <Sparkles className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#26160E] leading-snug">
                    تشكيلة متنوعة
                    <br />
                    لكل الأذواق
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#EAD5BC] text-[#3B2214] flex items-center justify-center shadow-sm">
                    <Coffee className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#26160E] leading-snug">
                    مذاق رائع
                    <br />
                    وجودة عالية
                  </p>
                </div>
              </div>

              {/* Center About Text */}
              <div className="lg:col-span-4 text-center lg:border-r lg:border-[#DEC9B0] lg:pr-8">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="h-px w-8 bg-[#B8936C]" aria-hidden="true" />
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#26160E]">عن بساطة</h2>
                  <span className="h-px w-8 bg-[#B8936C]" aria-hidden="true" />
                </div>
                <p className="text-sm sm:text-base text-[#594131] leading-relaxed">
                  {contactInfo.aboutText}
                </p>
                <a
                  href="#menu-section"
                  className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#24140C] text-[#FAF3EA] text-sm font-semibold hover:bg-[#3A2216] transition-colors whitespace-nowrap"
                >
                  <span>تصفح قائمتنا</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              {/* Left Tilted Framed Cafe Interior Photo (Matches Image 2 polaroid) */}
              <div className="lg:col-span-4 flex justify-center">
                <div className="bg-white p-2.5 rounded-xl shadow-lg border border-[#E5D3BD] transform -rotate-2 hover:rotate-0 transition-transform duration-300 max-w-sm w-full">
                  <div className="aspect-[4/3] overflow-hidden rounded-lg">
                    <ResilientImage
                      src={banners.aboutImageUrl}
                      alt="أجواء كافيه بساطة الداخلية"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BASATA MENU SECTION ("منيو بساطة") — Display Only, Zero Ordering */}
        <section id="menu-section" className="py-16 sm:py-20 bg-[#F3E7D8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            {/* Section Title with Hairline Rules matching Image 2 */}
            <div className="flex items-center justify-center gap-4 mb-10">
              <span className="h-px flex-1 max-w-[120px] bg-[#C5A480]" aria-hidden="true" />
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#26160E]">منيو بساطة</h2>
              <span className="h-px flex-1 max-w-[120px] bg-[#C5A480]" aria-hidden="true" />
            </div>

            {/* Category Photo Cards Row matching Image 2 */}
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                visibleCategories.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              } gap-5 mb-12`}
            >
              {visibleCategories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryCardClick(isSelected ? 'all' : cat.id)}
                    aria-pressed={isSelected}
                    className={`group relative overflow-hidden rounded-2xl aspect-[16/10] text-right shadow-md transition-transform duration-200 hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26160E] ${
                      isSelected ? 'ring-3 ring-[#26160E] ring-offset-2 ring-offset-[#F3E7D8]' : ''
                    }`}
                  >
                    <ResilientImage
                      src={cat.imageUrl}
                      alt={cat.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#190E08]/92 via-[#190E08]/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-[#FAF3EA] leading-tight">
                          {cat.label}
                        </h3>
                        <p className="text-xs text-[#E5C399] mt-0.5 tabular-nums-ar">
                          {formatItemCountAr(categoryCounts[cat.id])}
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-[#E5C399] text-[#23140D] flex items-center justify-center shrink-0 group-hover:bg-[#FAF3EA] transition-colors">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Filter Tabs + Live Search Bar */}
            <div
              id="menu-catalog"
              className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DEC9B0] mb-8"
            >
              <div
                role="tablist"
                aria-label="أقسام المنيو"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-[#26160E] text-[#FAF3EA]'
                      : 'bg-[#FBF5EE] text-[#4C3424] border border-[#DFC9B0] hover:bg-[#EFE1D0]'
                  }`}
                >
                  الكل ({menuItems.length})
                </button>
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#26160E] text-[#FAF3EA]'
                        : 'bg-[#FBF5EE] text-[#4C3424] border border-[#DFC9B0] hover:bg-[#EFE1D0]'
                    }`}
                  >
                    {cat.label} ({categoryCounts[cat.id]})
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search
                  className="h-4 w-4 text-[#7D5D46] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن مشروبك المفضل..."
                  aria-label="ابحث في المنيو"
                  className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#FBF5EE] border border-[#DFC9B0] text-sm text-[#26160E] placeholder:text-[#8E705B] focus:outline-none focus:border-[#26160E]"
                />
              </div>
            </div>

            {/* Menu Items Grid — Strictly Display Only (No Cart / No Order Buttons) */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 rounded-2xl bg-[#EAE0D2] animate-pulse border border-[#DFC9B0]"
                  />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-[#FBF5EE] border border-[#DFC9B0] rounded-2xl p-10 text-center">
                <Coffee className="h-10 w-10 text-[#8D6B52] mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#26160E]">لا توجد أصناف مطابقة للبحث</h3>
                <p className="text-sm text-[#6B4E3B] mt-1">
                  جرّب البحث باسم آخر أو عرض جميع أقسام المنيو.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-5 py-2 rounded-xl bg-[#26160E] text-[#FAF3EA] text-sm font-semibold hover:bg-[#3A2216] transition-colors cursor-pointer"
                >
                  عرض كل الأصناف
                </button>
              </div>
            ) : (
              <div
                data-testid="storefront-menu-grid"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filteredItems.map((item) => (
                  <article
                    key={item.id}
                    className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl p-3.5 flex items-center gap-3.5 hover:shadow-md transition-shadow"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#2C1A10]">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[15px] font-bold text-[#26160E] leading-snug">
                          {item.name}
                        </h3>
                        <span className="text-sm sm:text-base font-extrabold text-[#8B4F1F] whitespace-nowrap shrink-0 tabular-nums-ar">
                          {formatPriceEgp(item.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[#8A6952] mt-0.5">
                        {CATEGORY_LABELS[item.category]}
                      </p>
                      {item.description && (
                        <p className="text-xs text-[#5E4535] mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4. SPECIAL OFFERS BANNER + MOST FEATURED DRINKS — Matches Image 2 side-by-side layout */}
        <section id="offers-section" className="py-16 bg-[#F6EDE1] border-y border-[#E5D3BD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Featured / Popular Drinks (Right in RTL — 5 cols) */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="flex items-center justify-center gap-3 mb-5">
                  <span className="h-px flex-1 max-w-[60px] bg-[#C5A480]" aria-hidden="true" />
                  <h2 className="text-2xl font-extrabold text-[#26160E]">مختارات بساطة</h2>
                  <span className="h-px flex-1 max-w-[60px] bg-[#C5A480]" aria-hidden="true" />
                </div>

                <div className="grid grid-cols-3 gap-3.5 flex-1">
                  {featuredItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs flex flex-col"
                    >
                      <div className="aspect-square overflow-hidden bg-[#2C1A10]">
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 text-center flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-[#26160E] leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-[#8A6952] mt-0.5">
                            {CATEGORY_LABELS[item.category]}
                          </p>
                        </div>
                        <p className="mt-2 text-sm font-extrabold text-[#7B4419] tabular-nums-ar">
                          {formatPriceEgp(item.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Special Offers Dark Banner Card (Left in RTL — 7 cols) */}
              <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#1D110A] min-h-[260px] flex items-center shadow-lg">
                <ResilientImage
                  src={primaryOffer?.imageUrl || banners.offersBannerImageUrl}
                  alt="عروض بساطة الخاصة"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-l from-[#180D08]/95 via-[#180D08]/75 to-[#180D08]/25"
                />

                <div className="relative z-10 p-7 sm:p-9 max-w-md text-right">
                  {activeOffers.length > 0 && primaryOffer ? (
                    <>
                      {primaryOffer.badgeText && (
                        <p className="text-xs font-bold text-[#E5C399] mb-2">
                          {primaryOffer.badgeText}
                        </p>
                      )}
                      <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FAF3EA] leading-tight">
                        {primaryOffer.title}
                      </h2>
                      <p className="mt-2.5 text-sm sm:text-base text-[#EAD8C4] leading-relaxed">
                        {primaryOffer.subtitle}
                      </p>
                      {primaryOffer.priceText && (
                        <p className="mt-3 text-lg font-extrabold text-[#F2CFA3] tabular-nums-ar">
                          {primaryOffer.priceText}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setOffersModalOpen(true)}
                        className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E5C399] text-[#23140D] font-bold text-sm hover:bg-[#F3D8B6] transition-colors cursor-pointer"
                      >
                        <span>اكتشف كل العروض ({activeOffers.length})</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="text-3xl font-extrabold text-[#FAF3EA]">عروض خاصة</h2>
                      <p className="mt-2 text-sm text-[#EAD8C4] leading-relaxed">
                        تابعونا دائماً للاستمتاع بأحدث العروض الموسمية والمشروبات المميزة في {contactInfo.cafeName}.
                      </p>
                      <a
                        href="#menu-section"
                        className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E5C399] text-[#23140D] font-bold text-sm hover:bg-[#F3D8B6] transition-colors"
                      >
                        <span>استعرض المنيو</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PHOTO GALLERY ("معرض الصور") — Matches Image 2 5-card strip */}
        <section id="gallery-section" className="py-16 bg-[#F3E7D8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-center gap-4 mb-9">
              <span className="h-px flex-1 max-w-[120px] bg-[#C5A480]" aria-hidden="true" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#26160E]">معرض الصور</h2>
              <span className="h-px flex-1 max-w-[120px] bg-[#C5A480]" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {banners.galleryImages.map((imgUrl, index) => (
                <button
                  key={`${imgUrl.slice(0, 32)}-${index}`}
                  type="button"
                  onClick={() => setLightboxImage(imgUrl)}
                  aria-label={`تكبير صورة المعرض رقم ${index + 1}`}
                  className="group aspect-[4/3] rounded-2xl overflow-hidden bg-[#2C1A10] border border-[#DEC9B0] shadow-xs hover:shadow-md transition-shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26160E]"
                >
                  <ResilientImage
                    src={imgUrl}
                    alt={`صورة من أجواء كافيه بساطة ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* 6. DARK ESPRESSO FOOTER — Matches Image 2 footer with live editable contact details */}
      <footer id="contact-section" className="bg-[#1A0F0A] text-[#EFE0CE] border-t border-[#3A2418]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            {/* Brand + Tagline */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <BrandLogo variant="horizontal" light />
              <div className="hidden sm:block h-10 w-px bg-[#442C1F]" aria-hidden="true" />
              <p className="text-lg font-bold text-[#E5C399]">{contactInfo.tagline}</p>
            </div>

            {/* Live Editable Phone, Address & Hours */}
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#E5C399] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${contactInfo.phone}`}
                  dir="ltr"
                  className="hover:text-[#E5C399] transition-colors font-semibold tabular-nums-ar"
                >
                  {contactInfo.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#E5C399] shrink-0" aria-hidden="true" />
                <span>{contactInfo.address}</span>
              </div>
              {contactInfo.workingHours && (
                <div className="flex items-center gap-2.5 text-[#CBB59F]">
                  <Clock className="h-4 w-4 text-[#E5C399] shrink-0" aria-hidden="true" />
                  <span>{contactInfo.workingHours}</span>
                </div>
              )}
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap items-center md:justify-end gap-3">
              {contactInfo.facebookUrl && (
                <a
                  href={contactInfo.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="صفحة فيسبوك كافيه بساطة"
                  className="w-10 h-10 rounded-full bg-[#2C1A10] border border-[#4D3324] flex items-center justify-center text-[#F3D8B6] hover:bg-[#E5C399] hover:text-[#23140D] transition-colors"
                >
                  <Facebook className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {contactInfo.instagramUrl && (
                <a
                  href={contactInfo.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="حساب إنستغرام كافيه بساطة"
                  className="w-10 h-10 rounded-full bg-[#2C1A10] border border-[#4D3324] flex items-center justify-center text-[#F3D8B6] hover:bg-[#E5C399] hover:text-[#23140D] transition-colors"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#321E14] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A88F79]">
            <p>© {new Date().getFullYear()} {contactInfo.cafeName} — جميع الحقوق محفوظة.</p>
            <p>الموقع مخصص لعرض قائمة المشروبات والأسعار والعروض الحالية في الكافيه.</p>
          </div>

          {/* Discreet low-profile Admin Panel link at the very bottom */}
          <div className="mt-4 pt-2 flex justify-center">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[11px] text-[#5C4738] hover:text-[#A88F79] transition-colors cursor-pointer"
            >
              لوحة الإدارة
            </button>
          </div>
        </div>
      </footer>

      {/* All Active Offers Modal */}
      {offersModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offers-modal-title"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF5EE] text-[#26160E] border border-[#DFC9B0] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5D3BD] sticky top-0 bg-[#FBF5EE]">
              <h3 id="offers-modal-title" className="text-xl font-extrabold">
                عروض {contactInfo.cafeName} الحالية
              </h3>
              <button
                type="button"
                onClick={() => setOffersModalOpen(false)}
                aria-label="إغلاق نافذة العروض"
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#EFE2D1] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {activeOffers.length === 0 ? (
                <p className="text-center text-sm text-[#6B4E3B] py-8">
                  لا توجد عروض مفعّلة حالياً.
                </p>
              ) : (
                activeOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="flex flex-col sm:flex-row gap-4 bg-[#F5EBDE] border border-[#E2CCB3] rounded-xl overflow-hidden"
                  >
                    <div className="sm:w-44 aspect-[16/10] sm:aspect-auto shrink-0 bg-[#2C1A10]">
                      <ResilientImage
                        src={offer.imageUrl}
                        alt={offer.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-center">
                      {offer.badgeText && (
                        <span className="text-xs font-bold text-[#8B4F1F] mb-1">
                          {offer.badgeText}
                        </span>
                      )}
                      <h4 className="text-lg font-extrabold text-[#26160E]">{offer.title}</h4>
                      <p className="text-sm text-[#5B4333] mt-1 leading-relaxed">
                        {offer.subtitle}
                      </p>
                      {offer.priceText && (
                        <p className="mt-2.5 text-base font-extrabold text-[#26160E] tabular-nums-ar">
                          {offer.priceText}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="معاينة الصورة"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-[#1A0F0A] border border-[#4D3324]"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="إغلاق معاينة الصورة"
              className="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <ResilientImage
              src={lightboxImage}
              alt="معاينة صورة من كافيه بساطة"
              className="w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

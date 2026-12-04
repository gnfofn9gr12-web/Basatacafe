import type {
  BannerConfig,
  CategoryMeta,
  ContactInfo,
  MenuCategory,
  MenuItem,
  Offer,
  ValidationResult,
} from '../types/cafe';

export const VALID_CATEGORIES: readonly MenuCategory[] = [
  'coffee',
  'cappuccino',
  'hot_drinks',
  'cold_drinks',
];

export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export const CATEGORY_LABELS: Record<string, string> = {
  coffee: 'ركن القهوة',
  cappuccino: 'كابتشينو',
  hot_drinks: 'المشروبات الساخنة',
  cold_drinks: 'مشروبات باردة',
};

export function getCategoryLabel(
  categoryId: string,
  categories?: readonly CategoryMeta[]
): string {
  if (categories) {
    const found = categories.find((cat) => cat.id === categoryId);
    if (found) return found.label;
  }
  return CATEGORY_LABELS[categoryId] ?? 'قسم عام';
}

/**
 * Normalizes Arabic text for forgiving client-side menu search
 * (unifies Alef variants, Ta Marbuta / Ha, and Alef Maksura / Ya).
 */
export function normalizeArabic(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

export function filterMenuItems(
  items: MenuItem[],
  selectedCategory: MenuCategory | 'all',
  searchQuery: string,
  categories?: readonly CategoryMeta[]
): MenuItem[] {
  const normalizedQuery = normalizeArabic(searchQuery);

  return [...items]
    .filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = normalizeArabic(
        `${item.name} ${item.description} ${getCategoryLabel(item.category, categories)}`
      );
      return haystack.includes(normalizedQuery);
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'ar'));
}

export function getFeaturedItems(items: MenuItem[], limit = 3): MenuItem[] {
  const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  const featured = sorted.filter((item) => item.isFeatured);
  if (featured.length >= limit) {
    return featured.slice(0, limit);
  }
  const rest = sorted.filter((item) => !item.isFeatured);
  return [...featured, ...rest].slice(0, limit);
}

export function formatPriceEgp(price: number): string {
  if (!Number.isFinite(price)) return '0 ج.م';
  const rounded = Number.isInteger(price) ? String(price) : price.toFixed(2).replace(/\.00$/, '');
  return `${rounded} ج.م`;
}

export function formatItemCountAr(count: number): string {
  if (count === 0) return 'لا توجد أصناف';
  if (count === 1) return 'صنف واحد';
  if (count === 2) return 'صنفان';
  if (count >= 3 && count <= 10) return `${count} أصناف`;
  return `${count} صنفاً`;
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'item';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}-${Date.now()}-${rand}`;
}

export function validateCategoryInput(input: {
  label: string;
  subtitle: string;
  imageUrl: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedLabel = input.label.trim();

  if (trimmedLabel.length < 1) {
    errors.label = 'يرجى إدخال اسم القسم';
  } else if (trimmedLabel.length > 80) {
    errors.label = 'اسم القسم طويل جداً (الحد الأقصى 80 حرفاً)';
  }

  if (input.subtitle.trim().length > 160) {
    errors.subtitle = 'الوصف المختصر للقسم طويل جداً (الحد الأقصى 160 حرفاً)';
  }

  if (input.imageUrl.trim().length > 350000) {
    errors.imageUrl = 'حجم صورة القسم كبير جداً، يرجى اختيار صورة أصغر';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateMenuItemInput(
  input: {
    name: string;
    category: string;
    price: number;
    description: string;
    imageUrl: string;
  },
  allowedCategoryIds?: readonly string[]
): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = input.name.trim();
  const trimmedCategory = input.category.trim();

  if (trimmedName.length < 1) {
    errors.name = 'يرجى إدخال اسم الصنف';
  } else if (trimmedName.length > 120) {
    errors.name = 'اسم الصنف طويل جداً (الحد الأقصى 120 حرفاً)';
  }

  const validList = allowedCategoryIds && allowedCategoryIds.length > 0 ? allowedCategoryIds : VALID_CATEGORIES;
  if (!SAFE_ID_REGEX.test(trimmedCategory) || !validList.includes(trimmedCategory)) {
    errors.category = 'يرجى اختيار قسم صحيح';
  }

  if (typeof input.price !== 'number' || !Number.isFinite(input.price) || input.price < 0) {
    errors.price = 'يرجى إدخال سعر صحيح (0 أو أكبر)';
  } else if (input.price > 100000) {
    errors.price = 'السعر يتجاوز الحد المسموح به';
  }

  if (input.description.trim().length > 300) {
    errors.description = 'الوصف طويل جداً (الحد الأقصى 300 حرف)';
  }

  if (input.imageUrl.trim().length > 350000) {
    errors.imageUrl = 'حجم الصورة كبير جداً، يرجى اختيار صورة أصغر';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateOfferInput(input: {
  title: string;
  subtitle: string;
  badgeText: string;
  priceText: string;
  imageUrl: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.title.trim().length < 1) {
    errors.title = 'يرجى إدخال عنوان العرض';
  } else if (input.title.trim().length > 140) {
    errors.title = 'عنوان العرض طويل جداً (الحد الأقصى 140 حرفاً)';
  }

  if (input.subtitle.trim().length > 240) {
    errors.subtitle = 'تفاصيل العرض طويلة جداً (الحد الأقصى 240 حرفاً)';
  }

  if (input.badgeText.trim().length > 60) {
    errors.badgeText = 'الشارة الترويجية طويلة جداً';
  }

  if (input.priceText.trim().length > 60) {
    errors.priceText = 'نص السعر طويل جداً';
  }

  if (input.imageUrl.trim().length > 350000) {
    errors.imageUrl = 'حجم صورة العرض كبير جداً';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateBannerConfigInput(input: BannerConfig): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.heroTitle.trim().length < 1 || input.heroTitle.trim().length > 120) {
    errors.heroTitle = 'يرجى إدخال عنوان رئيسي صحيح (1 إلى 120 حرفاً)';
  }
  if (input.heroSubtitle.trim().length > 200) {
    errors.heroSubtitle = 'العنوان الفرعي طويل جداً';
  }
  if (input.heroImageUrl.length > 350000) {
    errors.heroImageUrl = 'حجم صورة البنر الرئيسي كبير جداً';
  }
  if (input.aboutImageUrl.length > 350000) {
    errors.aboutImageUrl = 'حجم صورة قسم عن بساطة كبير جداً';
  }
  if (input.offersBannerImageUrl.length > 350000) {
    errors.offersBannerImageUrl = 'حجم صورة بنر العروض كبير جداً';
  }
  if (!Array.isArray(input.galleryImages) || input.galleryImages.length > 8) {
    errors.galleryImages = 'الحد الأقصى لصور المعرض هو 8 صور';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactInfoInput(input: ContactInfo): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.cafeName.trim().length < 1 || input.cafeName.trim().length > 100) {
    errors.cafeName = 'يرجى إدخال اسم الكافيه';
  }
  if (input.phone.trim().length < 1 || input.phone.trim().length > 40) {
    errors.phone = 'يرجى إدخال رقم هاتف صحيح';
  }
  if (input.address.trim().length < 1 || input.address.trim().length > 240) {
    errors.address = 'يرجى إدخال العنوان';
  }
  if (input.aboutText.trim().length > 600) {
    errors.aboutText = 'نص التعريف بالكافيه طويل جداً (الحد الأقصى 600 حرف)';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function countItemsByCategory(
  items: MenuItem[],
  categories?: readonly CategoryMeta[]
): Record<string, number> {
  const counts: Record<string, number> = {
    coffee: 0,
    cappuccino: 0,
    hot_drinks: 0,
    cold_drinks: 0,
  };
  if (categories) {
    for (const cat of categories) {
      counts[cat.id] = 0;
    }
  }
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}

export function getActiveOffers(offers: Offer[]): Offer[] {
  return offers.filter((o) => o.isActive);
}

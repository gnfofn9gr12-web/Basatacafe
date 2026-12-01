export type MenuCategory = 'coffee' | 'cappuccino' | 'hot_drinks' | 'cold_drinks';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  priceText: string;
  imageUrl: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerConfig {
  heroImageUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutImageUrl: string;
  offersBannerImageUrl: string;
  galleryImages: string[];
  updatedAt?: string;
}

export interface ContactInfo {
  cafeName: string;
  tagline: string;
  aboutText: string;
  phone: string;
  whatsapp: string;
  address: string;
  workingHours: string;
  facebookUrl: string;
  instagramUrl: string;
  updatedAt?: string;
}

export interface CategoryMeta {
  id: MenuCategory;
  label: string;
  subtitle: string;
  imageUrl: string;
}

export type AdminTab = 'menu' | 'offers' | 'banners' | 'contact';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  BOOTSTRAP_OWNER_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  ASSET_IMAGES,
  CATEGORY_LIST,
  DEFAULT_BANNERS,
  DEFAULT_CONTACT_INFO,
  DEFAULT_MENU_ITEMS,
  DEFAULT_OFFERS,
} from '../data/defaultMenu';
import type { BannerConfig, CategoryMeta, ContactInfo, MenuItem, Offer } from '../types/cafe';
import { generateSafeId } from '../utils/menuLogic';

interface CafeDataContextValue {
  categories: CategoryMeta[];
  menuItems: MenuItem[];
  offers: Offer[];
  banners: BannerConfig;
  contactInfo: ContactInfo;
  loading: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  canManage: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInAdmin: (email: string, password: string) => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  addCategory: (cat: Omit<CategoryMeta, 'id' | 'sortOrder'>) => Promise<CategoryMeta>;
  deleteCategory: (categoryId: string, deleteItemsInCategory?: boolean) => Promise<void>;
  addMenuItem: (item: Omit<MenuItem, 'id' | 'sortOrder'>) => Promise<void>;
  updateMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (itemId: string) => Promise<void>;
  addOffer: (offer: Omit<Offer, 'id'>) => Promise<void>;
  updateOffer: (offer: Offer) => Promise<void>;
  deleteOffer: (offerId: string) => Promise<void>;
  saveBanners: (next: BannerConfig) => Promise<void>;
  saveContactInfo: (next: ContactInfo) => Promise<void>;
}

const CafeDataContext = createContext<CafeDataContextValue | null>(null);

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/too-many-requests':
      return 'تم حظر المحاولات مؤقتاً بسبب كثرة المحاولات الخاطئة. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل بعد في Firebase Console. يرجى تفعيله من Authentication ثم Sign-in method وإضافة حساب المدير.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.';
    default:
      return 'تعذر تسجيل الدخول. يرجى التأكد من البريد الإلكتروني وكلمة المرور والمحاولة مرة أخرى.';
  }
}

async function checkIsAuthorizedAdmin(signedUser: User): Promise<boolean> {
  const normalizedEmail = signedUser.email?.trim().toLowerCase() ?? '';
  if (normalizedEmail === ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  if (
    Boolean(signedUser.emailVerified) &&
    normalizedEmail === BOOTSTRAP_OWNER_EMAIL.toLowerCase()
  ) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', signedUser.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export function CafeDataProvider({ children }: { children: React.ReactNode }) {
  const [firestoreCategories, setFirestoreCategories] = useState<CategoryMeta[] | null>(null);
  const [firestoreMenu, setFirestoreMenu] = useState<MenuItem[] | null>(null);
  const [firestoreOffers, setFirestoreOffers] = useState<Offer[] | null>(null);
  const [firestoreBanners, setFirestoreBanners] = useState<BannerConfig | null>(null);
  const [firestoreContact, setFirestoreContact] = useState<ContactInfo | null>(null);

  const cloudCategoriesActiveRef = useRef(false);
  const cloudMenuActiveRef = useRef(false);
  const cloudOffersActiveRef = useRef(false);

  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const allowed = await checkIsAuthorizedAdmin(nextUser);
      setIsAdmin(allowed);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Public real-time Firestore listeners (strictly obeying query rules)
  useEffect(() => {
    let categoriesLoaded = false;
    let menuLoaded = false;
    let offersLoaded = false;
    let bannersLoaded = false;
    let contactLoaded = false;

    const markReady = () => {
      if (categoriesLoaded && menuLoaded && offersLoaded && bannersLoaded && contactLoaded) {
        setLoading(false);
      }
    };

    const categoriesQuery = query(collection(db, 'categories'), where('sortOrder', '>=', 0));
    const unsubCategories = onSnapshot(
      categoriesQuery,
      (snap) => {
        const list: CategoryMeta[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id ?? d.id),
              label: String(data.label ?? ''),
              subtitle: String(data.subtitle ?? ''),
              imageUrl: String(data.imageUrl ?? ASSET_IMAGES.turkishCoffee),
              sortOrder: Number(data.sortOrder ?? 100),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label, 'ar'));

        if (list.length > 0) {
          cloudCategoriesActiveRef.current = true;
          setFirestoreCategories(list);
        } else if (cloudCategoriesActiveRef.current) {
          setFirestoreCategories([]);
        } else {
          setFirestoreCategories(null);
        }
        categoriesLoaded = true;
        markReady();
      },
      (err) => {
        console.warn('Categories snapshot fallback:', err.message);
        categoriesLoaded = true;
        markReady();
      }
    );

    const menuQuery = query(collection(db, 'menuItems'), where('price', '>=', 0));
    const unsubMenu = onSnapshot(
      menuQuery,
      (snap) => {
        const items: MenuItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            name: String(data.name ?? ''),
            category: String(data.category ?? 'coffee'),
            price: Number(data.price ?? 0),
            description: String(data.description ?? ''),
            imageUrl: String(data.imageUrl ?? ''),
            isFeatured: Boolean(data.isFeatured),
            sortOrder: Number(data.sortOrder ?? 100),
          };
        });
        if (items.length > 0) {
          cloudMenuActiveRef.current = true;
          setFirestoreMenu(items);
        } else if (cloudMenuActiveRef.current) {
          setFirestoreMenu([]);
        } else {
          setFirestoreMenu(null);
        }
        menuLoaded = true;
        markReady();
      },
      (err) => {
        console.warn('Menu snapshot fallback:', err.message);
        menuLoaded = true;
        markReady();
      }
    );

    const offersQuery = query(collection(db, 'offers'), where('isActive', 'in', [true, false]));
    const unsubOffers = onSnapshot(
      offersQuery,
      (snap) => {
        const list: Offer[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            title: String(data.title ?? ''),
            subtitle: String(data.subtitle ?? ''),
            badgeText: String(data.badgeText ?? ''),
            priceText: String(data.priceText ?? ''),
            imageUrl: String(data.imageUrl ?? ''),
            isActive: Boolean(data.isActive),
          };
        });
        if (list.length > 0) {
          cloudOffersActiveRef.current = true;
          setFirestoreOffers(list);
        } else if (cloudOffersActiveRef.current) {
          setFirestoreOffers([]);
        } else {
          setFirestoreOffers(null);
        }
        offersLoaded = true;
        markReady();
      },
      (err) => {
        console.warn('Offers snapshot fallback:', err.message);
        offersLoaded = true;
        markReady();
      }
    );

    const unsubBanners = onSnapshot(
      doc(db, 'banners', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const savedHero = String(data.heroImageUrl ?? '').trim();
          const resolvedHero =
            !savedHero || savedHero === ASSET_IMAGES.hero
              ? DEFAULT_BANNERS.heroImageUrl
              : savedHero;
          setFirestoreBanners({
            heroImageUrl: resolvedHero,
            heroTitle: String(data.heroTitle ?? DEFAULT_BANNERS.heroTitle),
            heroSubtitle: String(data.heroSubtitle ?? DEFAULT_BANNERS.heroSubtitle),
            aboutImageUrl: String(data.aboutImageUrl ?? DEFAULT_BANNERS.aboutImageUrl),
            offersBannerImageUrl: String(
              data.offersBannerImageUrl ?? DEFAULT_BANNERS.offersBannerImageUrl
            ),
            galleryImages: Array.isArray(data.galleryImages)
              ? data.galleryImages.map(String)
              : DEFAULT_BANNERS.galleryImages,
          });
        } else {
          setFirestoreBanners(null);
        }
        bannersLoaded = true;
        markReady();
      },
      (err) => {
        console.warn('Banners snapshot fallback:', err.message);
        bannersLoaded = true;
        markReady();
      }
    );

    const unsubContact = onSnapshot(
      doc(db, 'contactInfo', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setFirestoreContact({
            cafeName: String(data.cafeName ?? DEFAULT_CONTACT_INFO.cafeName),
            tagline: String(data.tagline ?? DEFAULT_CONTACT_INFO.tagline),
            aboutText: String(data.aboutText ?? DEFAULT_CONTACT_INFO.aboutText),
            phone: String(data.phone ?? DEFAULT_CONTACT_INFO.phone),
            whatsapp: String(data.whatsapp ?? DEFAULT_CONTACT_INFO.whatsapp),
            address: String(data.address ?? DEFAULT_CONTACT_INFO.address),
            workingHours: String(data.workingHours ?? DEFAULT_CONTACT_INFO.workingHours),
            facebookUrl: String(data.facebookUrl ?? DEFAULT_CONTACT_INFO.facebookUrl),
            instagramUrl: String(data.instagramUrl ?? DEFAULT_CONTACT_INFO.instagramUrl),
          });
        } else {
          setFirestoreContact(null);
        }
        contactLoaded = true;
        markReady();
      },
      (err) => {
        console.warn('Contact snapshot fallback:', err.message);
        contactLoaded = true;
        markReady();
      }
    );

    const timer = window.setTimeout(() => setLoading(false), 2500);

    return () => {
      window.clearTimeout(timer);
      unsubCategories();
      unsubMenu();
      unsubOffers();
      unsubBanners();
      unsubContact();
    };
  }, []);

  const signInAdmin = useCallback(async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    const trimmedEmail = email.trim();
    try {
      const credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      const allowed = await checkIsAuthorizedAdmin(credential.user);
      if (!allowed) {
        await signOut(auth);
        setIsAdmin(false);
        setAuthError('هذا الحساب غير مخوّل للدخول إلى لوحة تحكم المدير.');
        return false;
      }
      setIsAdmin(true);
      return true;
    } catch (error) {
      setIsAdmin(false);
      setAuthError(mapFirebaseAuthError(error));
      return false;
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    setIsAdmin(false);
  }, []);

  // Seed default collections into Firestore on first admin write if still unseeded
  const ensureCloudCategoriesSeeded = useCallback(async () => {
    if (cloudCategoriesActiveRef.current) return;
    const batch = writeBatch(db);
    for (const cat of CATEGORY_LIST) {
      const ref = doc(db, 'categories', cat.id);
      batch.set(ref, {
        id: cat.id,
        label: cat.label,
        subtitle: cat.subtitle,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      cloudCategoriesActiveRef.current = true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'categories');
    }
  }, []);

  const ensureCloudMenuSeeded = useCallback(async () => {
    if (cloudMenuActiveRef.current) return;
    const batch = writeBatch(db);
    for (const item of DEFAULT_MENU_ITEMS) {
      const ref = doc(db, 'menuItems', item.id);
      batch.set(ref, {
        id: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        description: item.description,
        imageUrl: item.imageUrl,
        isFeatured: item.isFeatured,
        sortOrder: item.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      cloudMenuActiveRef.current = true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'menuItems');
    }
  }, []);

  const ensureCloudOffersSeeded = useCallback(async () => {
    if (cloudOffersActiveRef.current) return;
    const batch = writeBatch(db);
    for (const offer of DEFAULT_OFFERS) {
      const ref = doc(db, 'offers', offer.id);
      batch.set(ref, {
        id: offer.id,
        title: offer.title,
        subtitle: offer.subtitle,
        badgeText: offer.badgeText,
        priceText: offer.priceText,
        imageUrl: offer.imageUrl,
        isActive: offer.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      cloudOffersActiveRef.current = true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'offers');
    }
  }, []);

  const categories = useMemo(() => firestoreCategories ?? CATEGORY_LIST, [firestoreCategories]);
  const menuItems = useMemo(() => firestoreMenu ?? DEFAULT_MENU_ITEMS, [firestoreMenu]);
  const offers = useMemo(() => firestoreOffers ?? DEFAULT_OFFERS, [firestoreOffers]);
  const banners = useMemo(() => firestoreBanners ?? DEFAULT_BANNERS, [firestoreBanners]);
  const contactInfo = useMemo(() => firestoreContact ?? DEFAULT_CONTACT_INFO, [firestoreContact]);

  const addCategory = useCallback(
    async (input: Omit<CategoryMeta, 'id' | 'sortOrder'>): Promise<CategoryMeta> => {
      const id = generateSafeId('cat');
      const nextOrder =
        categories.reduce((max, cur) => Math.max(max, cur.sortOrder), 0) + 1;
      const newCategory: CategoryMeta = {
        id,
        label: input.label.trim(),
        subtitle: input.subtitle.trim(),
        imageUrl: input.imageUrl.trim() || ASSET_IMAGES.turkishCoffee,
        sortOrder: nextOrder,
      };

      await ensureCloudCategoriesSeeded();
      try {
        await setDoc(doc(db, 'categories', id), {
          id: newCategory.id,
          label: newCategory.label,
          subtitle: newCategory.subtitle,
          imageUrl: newCategory.imageUrl,
          sortOrder: newCategory.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cloudCategoriesActiveRef.current = true;
        return newCategory;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
      }
    },
    [categories, ensureCloudCategoriesSeeded]
  );

  const deleteCategory = useCallback(
    async (categoryId: string, deleteItemsInCategory = true) => {
      await ensureCloudCategoriesSeeded();
      if (deleteItemsInCategory) {
        await ensureCloudMenuSeeded();
      }
      try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'categories', categoryId));
        if (deleteItemsInCategory) {
          const itemsInCat = menuItems.filter((item) => item.category === categoryId);
          for (const item of itemsInCat) {
            batch.delete(doc(db, 'menuItems', item.id));
          }
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
      }
    },
    [ensureCloudCategoriesSeeded, ensureCloudMenuSeeded, menuItems]
  );

  const addMenuItem = useCallback(
    async (input: Omit<MenuItem, 'id' | 'sortOrder'>) => {
      const id = generateSafeId('item');
      const nextOrder =
        menuItems.reduce((max, cur) => Math.max(max, cur.sortOrder), 0) + 1;
      const newItem: MenuItem = {
        ...input,
        id,
        name: input.name.trim(),
        description: input.description.trim(),
        imageUrl: input.imageUrl.trim(),
        sortOrder: nextOrder,
      };

      await ensureCloudMenuSeeded();
      try {
        await setDoc(doc(db, 'menuItems', id), {
          id: newItem.id,
          name: newItem.name,
          category: newItem.category,
          price: newItem.price,
          description: newItem.description,
          imageUrl: newItem.imageUrl,
          isFeatured: newItem.isFeatured,
          sortOrder: newItem.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cloudMenuActiveRef.current = true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `menuItems/${id}`);
      }
    },
    [ensureCloudMenuSeeded, menuItems]
  );

  const updateMenuItem = useCallback(
    async (item: MenuItem) => {
      const cleanItem: MenuItem = {
        ...item,
        name: item.name.trim(),
        description: item.description.trim(),
        imageUrl: item.imageUrl.trim(),
      };

      await ensureCloudMenuSeeded();
      try {
        const ref = doc(db, 'menuItems', cleanItem.id);
        await updateDoc(ref, {
          name: cleanItem.name,
          category: cleanItem.category,
          price: cleanItem.price,
          description: cleanItem.description,
          imageUrl: cleanItem.imageUrl,
          isFeatured: cleanItem.isFeatured,
          sortOrder: cleanItem.sortOrder,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `menuItems/${cleanItem.id}`);
      }
    },
    [ensureCloudMenuSeeded]
  );

  const deleteMenuItem = useCallback(
    async (itemId: string) => {
      await ensureCloudMenuSeeded();
      try {
        await deleteDoc(doc(db, 'menuItems', itemId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `menuItems/${itemId}`);
      }
    },
    [ensureCloudMenuSeeded]
  );

  const addOffer = useCallback(
    async (input: Omit<Offer, 'id'>) => {
      const id = generateSafeId('offer');
      const newOffer: Offer = {
        ...input,
        id,
        title: input.title.trim(),
        subtitle: input.subtitle.trim(),
        badgeText: input.badgeText.trim(),
        priceText: input.priceText.trim(),
        imageUrl: input.imageUrl.trim(),
      };

      await ensureCloudOffersSeeded();
      try {
        await setDoc(doc(db, 'offers', id), {
          id: newOffer.id,
          title: newOffer.title,
          subtitle: newOffer.subtitle,
          badgeText: newOffer.badgeText,
          priceText: newOffer.priceText,
          imageUrl: newOffer.imageUrl,
          isActive: newOffer.isActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cloudOffersActiveRef.current = true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `offers/${id}`);
      }
    },
    [ensureCloudOffersSeeded]
  );

  const updateOffer = useCallback(
    async (offer: Offer) => {
      const cleanOffer: Offer = {
        ...offer,
        title: offer.title.trim(),
        subtitle: offer.subtitle.trim(),
        badgeText: offer.badgeText.trim(),
        priceText: offer.priceText.trim(),
        imageUrl: offer.imageUrl.trim(),
      };

      await ensureCloudOffersSeeded();
      try {
        await updateDoc(doc(db, 'offers', cleanOffer.id), {
          title: cleanOffer.title,
          subtitle: cleanOffer.subtitle,
          badgeText: cleanOffer.badgeText,
          priceText: cleanOffer.priceText,
          imageUrl: cleanOffer.imageUrl,
          isActive: cleanOffer.isActive,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `offers/${cleanOffer.id}`);
      }
    },
    [ensureCloudOffersSeeded]
  );

  const deleteOffer = useCallback(
    async (offerId: string) => {
      await ensureCloudOffersSeeded();
      try {
        await deleteDoc(doc(db, 'offers', offerId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `offers/${offerId}`);
      }
    },
    [ensureCloudOffersSeeded]
  );

  const saveBanners = useCallback(async (next: BannerConfig) => {
    const payload: BannerConfig = {
      heroImageUrl: next.heroImageUrl.trim(),
      heroTitle: next.heroTitle.trim(),
      heroSubtitle: next.heroSubtitle.trim(),
      aboutImageUrl: next.aboutImageUrl.trim(),
      offersBannerImageUrl: next.offersBannerImageUrl.trim(),
      galleryImages: next.galleryImages.slice(0, 8),
    };

    try {
      await setDoc(doc(db, 'banners', 'main'), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'banners/main');
    }
  }, []);

  const saveContactInfo = useCallback(async (next: ContactInfo) => {
    const payload: ContactInfo = {
      cafeName: next.cafeName.trim(),
      tagline: next.tagline.trim(),
      aboutText: next.aboutText.trim(),
      phone: next.phone.trim(),
      whatsapp: next.whatsapp.trim(),
      address: next.address.trim(),
      workingHours: next.workingHours.trim(),
      facebookUrl: next.facebookUrl.trim(),
      instagramUrl: next.instagramUrl.trim(),
    };

    try {
      await setDoc(doc(db, 'contactInfo', 'main'), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'contactInfo/main');
    }
  }, []);

  const value = useMemo<CafeDataContextValue>(
    () => ({
      categories,
      menuItems,
      offers,
      banners,
      contactInfo,
      loading,
      user,
      authReady,
      isAdmin,
      canManage: isAdmin,
      authError,
      clearAuthError,
      signInAdmin,
      signOutAdmin,
      addCategory,
      deleteCategory,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addOffer,
      updateOffer,
      deleteOffer,
      saveBanners,
      saveContactInfo,
    }),
    [
      categories,
      menuItems,
      offers,
      banners,
      contactInfo,
      loading,
      user,
      authReady,
      isAdmin,
      authError,
      clearAuthError,
      signInAdmin,
      signOutAdmin,
      addCategory,
      deleteCategory,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addOffer,
      updateOffer,
      deleteOffer,
      saveBanners,
      saveContactInfo,
    ]
  );

  return <CafeDataContext.Provider value={value}>{children}</CafeDataContext.Provider>;
}

export function useCafeData() {
  const ctx = useContext(CafeDataContext);
  if (!ctx) {
    throw new Error('useCafeData must be used inside CafeDataProvider');
  }
  return ctx;
}

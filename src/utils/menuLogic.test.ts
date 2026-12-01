import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countItemsByCategory,
  filterMenuItems,
  formatItemCountAr,
  formatPriceEgp,
  generateSafeId,
  getActiveOffers,
  getFeaturedItems,
  normalizeArabic,
  SAFE_ID_REGEX,
  validateBannerConfigInput,
  validateContactInfoInput,
  validateMenuItemInput,
  validateOfferInput,
} from './menuLogic';
import { DEFAULT_BANNERS, DEFAULT_CONTACT_INFO, DEFAULT_MENU_ITEMS, DEFAULT_OFFERS } from '../data/defaultMenu';

test('default seed matches all 27 real Basata menu items and exact prices', () => {
  assert.equal(DEFAULT_MENU_ITEMS.length, 27);
  const counts = countItemsByCategory(DEFAULT_MENU_ITEMS);
  assert.equal(counts.coffee, 9);
  assert.equal(counts.cappuccino, 7);
  assert.equal(counts.hot_drinks, 11);

  const espresso = DEFAULT_MENU_ITEMS.find((i) => i.name === 'بن اسبريسو');
  const tea = DEFAULT_MENU_ITEMS.find((i) => i.name === 'شاي');
  const oreo = DEFAULT_MENU_ITEMS.find((i) => i.name === 'شوكلت أوريو حليب');
  assert.equal(espresso?.price, 25);
  assert.equal(tea?.price, 5);
  assert.equal(oreo?.price, 25);
});

test('Arabic search normalizes Alef and Ta Marbuta variants accurately', () => {
  assert.equal(normalizeArabic('سحلب فواكة'), normalizeArabic('سحلب فواكه'));
  const results = filterMenuItems(DEFAULT_MENU_ITEMS, 'all', 'فواكه');
  assert.equal(results.length, 1);
  assert.equal(results[0].name, 'سحلب فواكة');

  const bondoqResults = filterMenuItems(DEFAULT_MENU_ITEMS, 'coffee', 'بندق');
  assert.equal(bondoqResults.length, 2);
});

test('category filtering isolates items cleanly', () => {
  const capItems = filterMenuItems(DEFAULT_MENU_ITEMS, 'cappuccino', '');
  assert.equal(capItems.length, 7);
  assert.ok(capItems.every((i) => i.category === 'cappuccino'));
});

test('featured items returns exactly 3 items even when fewer are flagged', () => {
  const featured = getFeaturedItems(DEFAULT_MENU_ITEMS, 3);
  assert.equal(featured.length, 3);
  const noneFlagged = DEFAULT_MENU_ITEMS.map((i) => ({ ...i, isFeatured: false }));
  assert.equal(getFeaturedItems(noneFlagged, 3).length, 3);
});

test('formatPriceEgp and formatItemCountAr format Arabic numbers cleanly', () => {
  assert.equal(formatPriceEgp(15), '15 ج.م');
  assert.equal(formatPriceEgp(22.5), '22.50 ج.م');
  assert.equal(formatPriceEgp(0), '0 ج.م');
  assert.equal(formatItemCountAr(1), 'صنف واحد');
  assert.equal(formatItemCountAr(2), 'صنفان');
  assert.equal(formatItemCountAr(9), '9 أصناف');
  assert.equal(formatItemCountAr(11), '11 صنفاً');
});

test('generateSafeId strictly adheres to Firestore security rule regex', () => {
  const id = generateSafeId('menu item!@#');
  assert.ok(SAFE_ID_REGEX.test(id));
});

test('validateMenuItemInput rejects empty name, negative price, and invalid category', () => {
  const invalid = validateMenuItemInput({
    name: '   ',
    category: 'invalid_cat',
    price: -10,
    description: '',
    imageUrl: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.price);

  const valid = validateMenuItemInput({
    name: 'لاتيه مثلج',
    category: 'cappuccino',
    price: 30,
    description: 'قهوة باردة بالحليب',
    imageUrl: '/src/assets/images/test.jpg',
  });
  assert.equal(valid.valid, true);
});

test('validateOfferInput, validateBannerConfigInput, and validateContactInfoInput enforce blueprint bounds', () => {
  assert.equal(
    validateOfferInput({
      title: '',
      subtitle: 'وصف',
      badgeText: '',
      priceText: '',
      imageUrl: '',
    }).valid,
    false
  );

  assert.equal(validateBannerConfigInput(DEFAULT_BANNERS).valid, true);
  assert.equal(
    validateBannerConfigInput({
      ...DEFAULT_BANNERS,
      galleryImages: new Array(10).fill('/img.jpg'),
    }).valid,
    false
  );

  assert.equal(validateContactInfoInput(DEFAULT_CONTACT_INFO).valid, true);
  assert.equal(
    validateContactInfoInput({ ...DEFAULT_CONTACT_INFO, phone: '' }).valid,
    false
  );
  assert.equal(getActiveOffers(DEFAULT_OFFERS).length, 2);
});

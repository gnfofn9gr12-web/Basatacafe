import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  SAFE_ID_REGEX,
  validateBannerConfigInput,
  validateContactInfoInput,
  validateMenuItemInput,
  validateOfferInput,
} from './src/utils/menuLogic';
import { DEFAULT_BANNERS, DEFAULT_CONTACT_INFO } from './src/data/defaultMenu';

const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('firestore.rules includes default-deny catch-all and password admin gate', () => {
  assert.match(rulesSource, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rulesSource, /request\.auth\.token\.firebase\.sign_in_provider == 'password'/);
  assert.match(rulesSource, /request\.auth\.token\.email == 'basatacafeadmin@gmail\.com'/);
  assert.match(rulesSource, /exists\(\/databases\/\$\(database\)\/documents\/admins\/\$\(request\.auth\.uid\)\)/);
});

test('firestore.rules enforces strict key allowlists and server timestamps on all writable collections', () => {
  for (const collectionMatch of [
    'match /categories/{categoryId}',
    'match /menuItems/{itemId}',
    'match /offers/{offerId}',
    'match /banners/{bannerId}',
    'match /contactInfo/{docId}',
    'match /admins/{uid}',
  ]) {
    assert.ok(rulesSource.includes(collectionMatch), `Missing rule block: ${collectionMatch}`);
  }
  assert.match(rulesSource, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesSource, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesSource, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesSource, /affectedKeys\(\)\.hasOnly\(/);
});

test('Dirty Dozen payload checks reject malformed IDs, negative prices, invalid categories, oversized arrays, and empty required fields', () => {
  // Payload 6: Negative price
  assert.equal(
    validateMenuItemInput({
      name: 'قهوة',
      category: 'coffee',
      price: -50,
      description: '',
      imageUrl: '',
    }).valid,
    false
  );

  // Payload 7: Invalid category
  assert.equal(
    validateMenuItemInput({
      name: 'مشروب غير مصرح',
      category: 'unauthorized',
      price: 20,
      description: '',
      imageUrl: '',
    }).valid,
    false
  );

  // Payload 8: Path ID poisoning
  assert.equal(SAFE_ID_REGEX.test('bad$id%with spaces'), false);
  assert.equal(SAFE_ID_REGEX.test('a'.repeat(130)), false);

  // Payload 11: Unbounded gallery array (> 8)
  assert.equal(
    validateBannerConfigInput({
      ...DEFAULT_BANNERS,
      galleryImages: new Array(25).fill('/src/assets/images/x.jpg'),
    }).valid,
    false
  );

  // Offer empty title
  assert.equal(
    validateOfferInput({
      title: '   ',
      subtitle: 'test',
      badgeText: '',
      priceText: '',
      imageUrl: '',
    }).valid,
    false
  );

  // Contact info missing required address
  assert.equal(
    validateContactInfoInput({
      ...DEFAULT_CONTACT_INFO,
      address: '',
    }).valid,
    false
  );
});

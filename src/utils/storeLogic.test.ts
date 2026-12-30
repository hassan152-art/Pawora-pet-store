import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  filterAndSortProducts,
  isValidImageUrl,
  pickFeaturedProducts,
  validateOrderInput,
  validateProductInput,
} from './storeLogic';
import type { Product } from '../types/store';

const sampleProducts: Product[] = [
  {
    id: 1,
    name: 'Salmon Cat Food 2kg',
    category: 'cat',
    sub: 'food',
    tag: 'Cat Food',
    artKey: 'salmon-bag',
    image: '',
    price: 30,
    stock: 5,
    active: 1,
    description: 'Omega-rich Atlantic salmon formula.',
  },
  {
    id: 2,
    name: 'Feather Wand Teaser',
    category: 'cat',
    sub: 'accessories',
    tag: 'Cat Accessories',
    artKey: 'feather-wand',
    image: '',
    price: 8,
    stock: 2,
    active: 1,
    description: 'Playful interactive teaser wand.',
  },
  {
    id: 3,
    name: 'Premium Dog Food 3kg',
    category: 'dog',
    sub: 'food',
    tag: 'Dog Food',
    artKey: 'dog-food-bag',
    image: '',
    price: 35,
    stock: 10,
    active: 1,
    description: 'Balanced kibble with real chicken.',
  },
  {
    id: 4,
    name: 'Hidden Collar',
    category: 'dog',
    sub: 'accessories',
    tag: 'Dog Accessories',
    artKey: 'dog-leash',
    image: '',
    price: 12,
    stock: 10,
    active: 0,
    description: 'Inactive product.',
  },
];

test('calculateCartTotals applies delivery fee below threshold and waives it at threshold', () => {
  const below = calculateCartTotals({ 1: 1 }, sampleProducts, 50, 4.99);
  assert.equal(below.itemCount, 1);
  assert.equal(below.subtotal, 30);
  assert.equal(below.deliveryFee, 4.99);
  assert.equal(below.total, 34.99);
  assert.equal(below.remainingForFreeDelivery, 20);
  assert.equal(below.progressPct, 60);

  const above = calculateCartTotals({ 1: 2 }, sampleProducts, 50, 4.99);
  assert.equal(above.subtotal, 60);
  assert.equal(above.deliveryFee, 0);
  assert.equal(above.total, 60);
  assert.equal(above.remainingForFreeDelivery, 0);
  assert.equal(above.progressPct, 100);
});

test('calculateCartTotals caps quantity at available stock and ignores inactive items', () => {
  const totals = calculateCartTotals({ 2: 9, 4: 1 }, sampleProducts, 50, 4.99);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.subtotal, 16);
});

test('filterAndSortProducts filters by category, subcategory, search query, and sorts', () => {
  const catFood = filterAndSortProducts(sampleProducts, { category: 'cat', sub: 'food' });
  assert.equal(catFood.length, 1);
  assert.equal(catFood[0].id, 1);

  const search = filterAndSortProducts(sampleProducts, { query: 'salmon' });
  assert.equal(search.length, 1);

  const byPriceAsc = filterAndSortProducts(sampleProducts, { sort: 'price-asc' });
  assert.deepEqual(
    byPriceAsc.map((p) => p.id),
    [2, 1, 3]
  );
});

test('validateOrderInput needs email, full address and a real payment slip', () => {
  const ok = {
    name: 'Ayesha Khan', email: 'a@example.com', phone: '0300-1234567',
    address: 'House 12, Street 4', area: 'Gulshan', city: 'Karachi', state: 'Sindh',
    country: 'Pakistan', payment: 'JazzCash', receipt: 'data:image/jpeg;base64,/9j/AAAA',
    items: [{ id: 1, qty: 1 }],
  };
  assert.equal(validateOrderInput(ok), null);
  assert.match(validateOrderInput({ ...ok, email: 'nope' }) || '', /email/i);
  assert.match(validateOrderInput({ ...ok, area: '' }) || '', /area/i);
  assert.match(validateOrderInput({ ...ok, receipt: '' }) || '', /slip/i);
  assert.match(validateOrderInput({ ...ok, receipt: 'data:image/jpeg;base64,PHN2Zz4=' }) || '', /slip/i);
  assert.match(validateOrderInput({ ...ok, payment: 'COD' }) || '', /payment method/i);
});

test('isValidImageUrl and validateProductInput reject unsafe schemes', () => {
  assert.equal(isValidImageUrl(''), true);
  assert.equal(isValidImageUrl('/images/pawora-hero.jpg'), true);
  assert.equal(isValidImageUrl('https://example.com/item.jpg'), true);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.match(
    validateProductInput({
      name: 'Bad',
      price: 10,
      stock: 5,
      category: 'cat',
      sub: 'food',
      image: 'javascript:alert(1)',
    }) || '',
    /Image URL/i
  );
});

test('pickFeaturedProducts returns balanced active picks per pet', () => {
  const picks = pickFeaturedProducts(sampleProducts, 1);
  assert.deepEqual(
    picks.map((p) => p.category),
    ['cat', 'dog']
  );
});

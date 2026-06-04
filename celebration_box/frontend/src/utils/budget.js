/** Price the customer pays (after discount if any). */
export function getEffectivePrice(product) {
  if (!product) return 0;
  const discount = product.discount_price;
  if (discount != null && discount > 0) return discount;
  return product.price ?? 0;
}

export function isWithinBudget(product, maxPrice) {
  return getEffectivePrice(product) <= maxPrice;
}

export function formatRupee(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const BUDGET_TIERS = [
  { id: '499', label: 'Under ₹499', max: 499, hint: 'Small surprises & add-ons' },
  { id: '999', label: 'Under ₹999', max: 999, hint: 'Most popular budget picks' },
  { id: '1499', label: 'Under ₹1,499', max: 1499, hint: 'Premium feel, smart spend' },
];

export const BUDGET_OCCASIONS = [
  { id: 'all', label: 'All occasions' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'festive', label: 'Festivals' },
  { id: 'anniversary', label: 'Anniversary' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'baby-shower', label: 'Baby shower' },
  { id: 'corporate', label: 'Corporate' },
];

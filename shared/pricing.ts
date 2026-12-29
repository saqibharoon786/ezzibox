import type { StoreProduct, StorePromotion } from "./store";

export function discountFor(productId: string, promotions: StorePromotion[]) {
  let best = 0;
  for (const promotion of promotions) {
    if (!promotion.active || !promotion.productIds.includes(productId)) continue;
    if (promotion.discountPercent > best) best = promotion.discountPercent;
  }
  return best;
}

export function sellingPrice(product: StoreProduct, promotions: StorePromotion[]) {
  const discount = discountFor(product.id, promotions);
  if (discount < 1) return product.price;
  return Math.max(1, Math.round((product.price * (100 - discount)) / 100));
}

export function presentProduct(product: StoreProduct, promotions: StorePromotion[]): StoreProduct {
  const price = sellingPrice(product, promotions);
  if (price >= product.price) return product;
  return { ...product, price, compareAt: Math.max(product.compareAt, product.price) };
}

export function leadOffer(promotions: StorePromotion[]) {
  const offers = promotions.filter((promotion) => promotion.active && promotion.kind === "offer");
  return offers.toSorted((left, right) => right.discountPercent - left.discountPercent)[0] ?? null;
}

export function dealProductIds(promotions: StorePromotion[]) {
  const ids = new Set<string>();
  for (const promotion of promotions) {
    if (!promotion.active || promotion.kind === "offer") continue;
    for (const id of promotion.productIds) ids.add(id);
  }
  return ids;
}

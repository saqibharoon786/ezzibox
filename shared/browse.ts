import type { StoreProduct } from "./store";

export function filterCatalog(products: StoreProduct[], query: string, category: string) {
  const q = query.trim().toLowerCase();
  return products
    .filter((product) => {
      if (!product.active) return false;
      if (category.length > 0 && product.category !== category) return false;
      if (q.length < 1) return true;
      const badge = product.badge ?? "";
      return `${product.name} ${product.category} ${product.description} ${badge}`.toLowerCase().includes(q);
    })
    .toSorted((left, right) => right.createdAt.localeCompare(left.createdAt));
}

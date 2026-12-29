import { describe, expect, it } from "vitest";

import { presentProduct, sellingPrice } from "@/lib/pricing";
import type { StoreProduct, StorePromotion } from "@/types/store";

const clock: StoreProduct = {
  id: "clock",
  name: "Clock",
  category: "Home Decorations",
  price: 4990,
  compareAt: 7990,
  image: "/images/home-decor-grid.png",
  images: ["/images/home-decor-grid.png"],
  imageMode: "crop",
  position: "top-left",
  rating: 5,
  reviews: 1,
  badge: null,
  stock: 10,
  description: "Clock",
  active: true,
  createdAt: "2026-01-01T00:00:00.000Z",
};

const sale: StorePromotion = {
  id: "sale-1",
  kind: "sale",
  title: "Weekend sale",
  detail: "Selected home pieces",
  discountPercent: 10,
  productIds: ["clock"],
  active: true,
  createdAt: "2026-12-16T00:00:00.000Z",
};

describe("sellingPrice", () => {
  it("applies the best active discount and keeps the original price as the was price", () => {
    expect(sellingPrice(clock, [sale])).toBe(4491);
    const shown = presentProduct(clock, [sale]);
    expect(shown.price).toBe(4491);
    expect(shown.compareAt).toBe(7990);
    expect(sellingPrice(clock, [{ ...sale, active: false }])).toBe(4990);
  });
});

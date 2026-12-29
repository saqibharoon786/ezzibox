import { describe, expect, it } from "vitest";

import { filterCatalog } from "@/lib/browse";
import type { StoreProduct } from "@/types/store";

function item(patch: Partial<StoreProduct> & Pick<StoreProduct, "id" | "name" | "category">): StoreProduct {
  return {
    price: 1000,
    compareAt: 1000,
    image: "/images/home-decor-grid.png",
    images: ["/images/home-decor-grid.png"],
    imageMode: "photo",
    position: null,
    rating: 5,
    reviews: 0,
    badge: null,
    stock: 4,
    description: patch.name,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...patch,
  };
}

const clock = item({
  id: "clock",
  name: "Black & Gold Wall Clock",
  category: "Home Decorations",
  description: "A brass clock for the living room",
  createdAt: "2026-02-01T00:00:00.000Z",
});
const watch = item({
  id: "watch",
  name: "Blue Dial Silver Watch",
  category: "Watches",
  createdAt: "2026-03-01T00:00:00.000Z",
});
const hidden = item({ id: "hidden", name: "Secret vase", category: "Home Decorations", active: false });

describe("filterCatalog", () => {
  it("keeps active products, matches search text, and puts the newest first", () => {
    const all = filterCatalog([clock, watch, hidden], "", "");
    expect(all.map((product) => product.id)).toEqual(["watch", "clock"]);
    expect(filterCatalog([clock, watch], "brass", "").map((product) => product.id)).toEqual(["clock"]);
    expect(filterCatalog([clock, watch], "", "Watches").map((product) => product.id)).toEqual(["watch"]);
  });
});

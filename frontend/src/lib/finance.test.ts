import { describe, expect, it } from "vitest";

import { summarizeFinance } from "@/lib/finance";
import type { StoreOrder } from "@/types/store";

function order(partial: Pick<StoreOrder, "total" | "status" | "createdAt"> & Partial<StoreOrder>): StoreOrder {
  return {
    id: "EZ-1",
    customerName: "Ayesha",
    phone: "03001234567",
    city: "Lahore",
    address: "Gulberg",
    payment: "Cash on Delivery",
    transactionId: "",
    items: [
      {
        productId: "wall-clock",
        name: "Clock",
        category: "Home Decorations",
        price: partial.total,
        qty: 1,
        image: "/images/home-decor-grid.png",
      },
    ],
    ...partial,
  };
}

describe("summarizeFinance", () => {
  it("adds placed orders to sales and drops cancelled ones", () => {
    const summary = summarizeFinance(
      [
        order({ total: 4990, status: "pending", createdAt: "2026-12-16T08:00:00.000Z" }),
        order({ total: 1890, status: "paid", createdAt: "2026-12-16T09:00:00.000Z", payment: "JazzCash" }),
        order({ total: 9990, status: "cancelled", createdAt: "2026-12-16T10:00:00.000Z" }),
      ],
      new Date("2026-12-16T12:00:00.000Z"),
    );

    expect(summary.sales).toBe(6880);
    expect(summary.collected).toBe(1890);
    expect(summary.awaiting).toBe(4990);
    expect(summary.orders).toBe(2);
    expect(summary.units).toBe(2);
    expect(summary.byCategory[0]?.category).toBe("Home Decorations");
    expect(summary.byPayment.map((row) => row.payment).toSorted()).toEqual(["Cash on Delivery", "JazzCash"]);
  });
});

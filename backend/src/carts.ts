import { sellingPrice } from "../../shared/pricing";
import type { StoreCart } from "../../shared/store";
import { editStore } from "./db";

type CartLine = { productId: string; qty: number };
type CartSave = { ok: true; cart: StoreCart | null } | { ok: false; error: string };

export function saveOpenCart(id: string, lines: CartLine[]) {
  return editStore((db): { persist: boolean; value: CartSave } => {
    if (!/^[a-zA-Z0-9-]{8,40}$/.test(id)) {
      return { persist: false, value: { ok: false, error: "Cart is invalid." } };
    }
    const existing = db.carts.find((cart) => cart.id === id);
    if (existing?.status === "ordered") {
      return { persist: false, value: { ok: true, cart: existing } };
    }

    const items: StoreCart["items"] = [];
    for (const line of lines.slice(0, 30)) {
      const product = db.products.find((item) => item.id === line.productId && item.active);
      const qty = Math.floor(line.qty);
      if (!product || product.stock < 1 || qty < 1) continue;
      items.push({
        productId: product.id,
        name: product.name,
        price: sellingPrice(product, db.promotions),
        qty: Math.min(qty, product.stock, 20),
        image: product.image,
      });
    }

    if (items.length === 0) {
      db.carts = db.carts.filter((cart) => cart.id !== id);
      return { persist: true, value: { ok: true, cart: null } };
    }

    const cart: StoreCart = {
      id,
      updatedAt: new Date().toISOString(),
      status: "open",
      orderId: "",
      items,
    };
    const index = db.carts.findIndex((item) => item.id === id);
    if (index >= 0) db.carts[index] = cart;
    else db.carts.unshift(cart);
    return { persist: true, value: { ok: true, cart } };
  });
}

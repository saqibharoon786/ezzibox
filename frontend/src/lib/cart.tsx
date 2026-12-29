import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { CropPosition } from "@/components/product-crop";
import { syncCart } from "@/lib/api";
import type { StoreProduct } from "@/types/store";

const STORAGE_KEY = "ezzibox-cart";
const ID_KEY = "ezzibox-cart-id";

export type CartLine = {
  productId: string;
  name: string;
  price: number;
  image: string;
  imageMode: "crop" | "photo";
  position: CropPosition | null;
  stock: number;
  qty: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textField(value: Record<string, unknown>, key: string) {
  return value[key];
}

function isCartLine(value: unknown): value is CartLine {
  if (!isRecord(value)) return false;
  const mode = textField(value, "imageMode");
  const position = textField(value, "position");
  return (
    typeof textField(value, "productId") === "string" &&
    typeof textField(value, "name") === "string" &&
    typeof textField(value, "price") === "number" &&
    typeof textField(value, "image") === "string" &&
    (mode === "crop" || mode === "photo") &&
    (position === null ||
      position === "top-left" ||
      position === "top-right" ||
      position === "bottom-left" ||
      position === "bottom-right") &&
    typeof textField(value, "stock") === "number" &&
    typeof textField(value, "qty") === "number"
  );
}

function storedCartId() {
  const existing = localStorage.getItem(ID_KEY);
  if (existing && /^[a-zA-Z0-9-]{8,40}$/.test(existing)) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(ID_KEY, id);
  return id;
}

type CartContextValue = {
  cartId: string;
  lines: CartLine[];
  count: number;
  total: number;
  add: (product: StoreProduct, amount?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  finishOrder: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartId, setCartId] = useState("");
  const [ready, setReady] = useState(false);
  const skipServer = useRef(false);
  const generation = useRef(0);

  useEffect(() => {
    setCartId(storedCartId());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(parsed.filter(isCartLine));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  useEffect(() => {
    if (!ready || !cartId) return;
    if (skipServer.current) {
      skipServer.current = false;
      return;
    }
    const ticket = generation.current + 1;
    generation.current = ticket;
    const timer = window.setTimeout(() => {
      void syncCart({
        data: { id: cartId, items: lines.map((line) => ({ productId: line.productId, qty: line.qty })) },
      })
        .then((result) => {
          if (ticket !== generation.current || !result.ok || !result.cart) return;
          setLines((current) => {
            const next = current.flatMap((line) => {
              const saved = result.cart?.items.find((item) => item.productId === line.productId);
              if (!saved) return [];
              return [{ ...line, name: saved.name, price: saved.price, qty: saved.qty }];
            });
            const same =
              next.length === current.length &&
              next.every((line, index) => {
                const previous = current[index];
                return previous !== undefined && previous.price === line.price && previous.qty === line.qty && previous.name === line.name;
              });
            if (same) return current;
            skipServer.current = true;
            return next;
          });
        })
        .catch(() => undefined);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [lines, ready, cartId]);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((total, line) => total + line.qty, 0);
    const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

    return {
      cartId,
      lines,
      count,
      total,
      add(product, amount = 1) {
        if (!product.active || product.stock < 1) return;
        const extra = Math.max(1, Math.min(Math.floor(amount), product.stock));
        setLines((current) => {
          const existing = current.find((line) => line.productId === product.id);
          if (existing) {
            return current.map((line) =>
              line.productId === product.id
                ? { ...line, qty: Math.min(line.qty + extra, product.stock), stock: product.stock, price: product.price }
                : line,
            );
          }
          return [
            ...current,
            {
              productId: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              imageMode: product.imageMode,
              position: product.position,
              stock: product.stock,
              qty: Math.min(extra, product.stock),
            },
          ];
        });
      },
      setQty(productId, qty) {
        setLines((current) =>
          current.flatMap((line) => {
            if (line.productId !== productId) return [line];
            if (qty < 1) return [];
            return [{ ...line, qty: Math.min(qty, Math.max(line.stock, 1)) }];
          }),
        );
      },
      remove(productId) {
        setLines((current) => current.filter((line) => line.productId !== productId));
      },
      clear() {
        setLines([]);
      },
      finishOrder() {
        const nextId = crypto.randomUUID();
        localStorage.setItem(ID_KEY, nextId);
        setCartId(nextId);
        setLines([]);
      },
    };
  }, [cartId, lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

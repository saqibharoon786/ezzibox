import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { catalog } from "../../shared/catalog";
import { filterCatalog } from "../../shared/browse";
import { summarizeFinance } from "../../shared/finance";
import { sellingPrice } from "../../shared/pricing";
import {
  isPromotionKind,
  isStoreCategory,
  type CheckoutInput,
  type OrderStatus,
  type ProductInput,
  type PromotionInput,
  type StoreCart,
  type StoreCategory,
  type StoreOrder,
  type StoreProduct,
  type StorePromotion,
} from "../../shared/store";

type Database = {
  products: StoreProduct[];
  orders: StoreOrder[];
  promotions: StorePromotion[];
  carts: StoreCart[];
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const storePath = path.join(root, "data", "store.json");
const uploadsDir = path.join(root, "uploads");

let queue: Promise<void> = Promise.resolve();

function seedProducts(): StoreProduct[] {
  return catalog.map((product) => ({
    id: product.id,
    name: product.name,
    category: isStoreCategory(product.category) ? product.category : "Home Decorations",
    price: product.price,
    compareAt: product.compareAt,
    image: product.image,
    images: [product.image],
    imageMode: "crop" as const,
    position: product.position,
    rating: product.rating,
    reviews: product.reviews,
    badge: product.badge ?? null,
    stock: 24,
    description: `${product.name} from the Ezzibox ${product.category.toLowerCase()} collection.`,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  }));
}

async function writeDatabase(db: Database) {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(db, null, 2), "utf8");
}

function isDatabase(value: unknown): value is Database {
  if (typeof value !== "object" || value === null) return false;
  if (!("products" in value) || !("orders" in value)) return false;
  return Array.isArray(value.products) && Array.isArray(value.orders);
}

function isMissingFile(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

function listedImages(product: StoreProduct) {
  const raw: unknown = product.images;
  if (!Array.isArray(raw)) return [product.image];
  const images = raw.filter((item): item is string => typeof item === "string" && item.startsWith("/"));
  return images.length > 0 ? images : [product.image];
}

function normalizeProduct(product: StoreProduct): StoreProduct {
  const images = listedImages(product);
  const image = images[0] ?? product.image;
  return { ...product, image, images };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeOrder(order: StoreOrder): StoreOrder {
  const raw: unknown = order.transactionId;
  return { ...order, transactionId: typeof raw === "string" ? raw.slice(0, 40) : "" };
}

function normalizePromotion(value: unknown): StorePromotion | null {
  if (!isRecord(value)) return null;
  const kind = value["kind"];
  const id = value["id"];
  const title = value["title"];
  if (typeof kind !== "string" || !isPromotionKind(kind) || typeof id !== "string" || typeof title !== "string") return null;
  const discount = value["discountPercent"];
  const productIds = value["productIds"];
  const detail = value["detail"];
  const createdAt = value["createdAt"];
  return {
    id,
    kind,
    title,
    detail: typeof detail === "string" ? detail : "",
    discountPercent: typeof discount === "number" ? Math.trunc(discount) : 0,
    productIds: Array.isArray(productIds) ? productIds.filter((item): item is string => typeof item === "string") : [],
    active: value["active"] === true,
    createdAt: typeof createdAt === "string" ? createdAt : "2026-01-01T00:00:00.000Z",
  };
}

function listedCarts(db: Database) {
  const raw: unknown = db.carts;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (!isRecord(item) || typeof item["id"] !== "string") return [];
    const status = item["status"] === "ordered" ? "ordered" : "open";
    const itemsRaw = item["items"];
    const items = Array.isArray(itemsRaw)
      ? itemsRaw.flatMap((line) => {
          if (!isRecord(line) || typeof line["productId"] !== "string" || typeof line["name"] !== "string") return [];
          const price = line["price"];
          const qty = line["qty"];
          return [
            {
              productId: line["productId"],
              name: line["name"],
              price: typeof price === "number" ? Math.trunc(price) : 0,
              qty: typeof qty === "number" ? Math.trunc(qty) : 1,
              image: typeof line["image"] === "string" ? line["image"] : "",
            },
          ];
        })
      : [];
    return [
      {
        id: item["id"],
        updatedAt: typeof item["updatedAt"] === "string" ? item["updatedAt"] : "2026-01-01T00:00:00.000Z",
        status,
        orderId: typeof item["orderId"] === "string" ? item["orderId"] : "",
        items,
      } satisfies StoreCart,
    ];
  });
}

function listedPromotions(db: Database) {
  const raw: unknown = db.promotions;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    const promotion = normalizePromotion(item);
    return promotion ? [promotion] : [];
  });
}

function normalizeDatabase(db: Database) {
  db.products = db.products.map(normalizeProduct);
  db.orders = db.orders.map(normalizeOrder);
  db.promotions = listedPromotions(db);
  db.carts = listedCarts(db);
  return db;
}

async function readDatabase(): Promise<Database> {
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!isDatabase(parsed)) throw new Error("Store file is invalid.");
    return normalizeDatabase(parsed);
  } catch (error) {
    if (!isMissingFile(error)) throw error;
    const seeded = normalizeDatabase({ products: seedProducts(), orders: [] as StoreOrder[], promotions: [], carts: [] });
    await writeDatabase(seeded);
    return seeded;
  }
}

type Outcome<T> = { persist: boolean; value: T };
type Failure = { ok: false; error: string };
type ProductSave = { ok: true; product: StoreProduct } | Failure;
type CatalogPage = { products: StoreProduct[]; promotions: StorePromotion[] };
type ProductPageData =
  | { found: false }
  | { found: true; product: StoreProduct; related: StoreProduct[]; promotions: StorePromotion[] };
type Ack = { ok: true } | Failure;
type OrderSave = { ok: true; order: StoreOrder } | Failure;

function exclusive<T>(work: (db: Database) => Outcome<T> | Promise<Outcome<T>>): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDatabase();
    const outcome = await work(db);
    if (outcome.persist) await writeDatabase(db);
    return outcome.value;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function cleanText(value: string, max: number) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function isCategory(value: string): value is StoreCategory {
  return isStoreCategory(value);
}

function saveImage(dataUrl: string, id: string) {
  const match = /^data:image\/(jpeg|png|webp);base64,([a-z0-9+/=\r\n]+)$/i.exec(dataUrl);
  if (!match) return { error: "Use a JPG, PNG, or WebP image." } as const;
  const body = match[2] ?? "";
  if (body.length > 2_200_000) return { error: "Image must be under 1.5 MB." } as const;
  const buffer = Buffer.from(body, "base64");
  if (buffer.length === 0 || buffer.length > 1_500_000) return { error: "Image must be under 1.5 MB." } as const;
  const extension = match[1]?.toLowerCase() === "jpeg" ? "jpg" : match[1]?.toLowerCase();
  const filename = `${id}.${extension}`;
  return { filename, buffer } as const;
}

async function writeUpload(filename: string, buffer: Buffer) {
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, filename), buffer);
}

function productFromInput(
  input: ProductInput,
  images: string[],
  imageMode: StoreProduct["imageMode"],
  id: string,
  createdAt: string,
  position: StoreProduct["position"],
  rating: number,
  reviews: number,
): StoreProduct | { error: string } {
  const name = cleanText(input.name, 80);
  const description = cleanText(input.description, 400);
  const badge = cleanText(input.badge, 24);
  const image = images[0];
  if (!image) return { error: "Add at least one product photo." };
  if (name.length < 2) return { error: "Product name is too short." };
  if (!isCategory(input.category)) return { error: "Choose a store category." };
  if (!Number.isInteger(input.price) || input.price < 1 || input.price > 1_000_000) {
    return { error: "Enter a valid price in rupees." };
  }
  if (!Number.isInteger(input.stock) || input.stock < 0 || input.stock > 10_000) {
    return { error: "Enter a valid stock quantity." };
  }
  const compareAt = Number.isInteger(input.compareAt) && input.compareAt > input.price ? input.compareAt : input.price;
  return {
    id,
    name,
    category: input.category,
    price: input.price,
    compareAt,
    image,
    images,
    imageMode,
    position,
    rating,
    reviews,
    badge: badge || null,
    stock: input.stock,
    description: description || `${name} from Ezzibox.`,
    active: true,
    createdAt,
  };
}

async function removeUpload(src: string) {
  if (!src.startsWith("/uploads/")) return;
  const relative = src.replace(/^\/+/, "");
  await unlink(path.join(root, "public", relative)).catch(() => undefined);
}

function resolveGallery(input: ProductInput, current: StoreProduct | null, id: string) {
  if (input.gallery.length < 1) return { error: "Add at least one product photo." } as const;
  if (input.gallery.length > 8) return { error: "You can upload up to 8 photos." } as const;
  const owned = new Set(current ? listedImages(current) : []);
  const images: string[] = [];
  const writes: Array<{ filename: string; buffer: Buffer }> = [];
  for (let index = 0; index < input.gallery.length; index += 1) {
    const item = input.gallery[index];
    if (!item) return { error: "Add at least one product photo." } as const;
    if (item.kind === "existing") {
      if (!owned.has(item.src)) return { error: "One of the photos is not on this product." } as const;
      images.push(item.src);
      continue;
    }
    const saved = saveImage(item.dataUrl, `${id}-${index}-${Date.now().toString(36)}`);
    if ("error" in saved) return { error: saved.error } as const;
    images.push(`/uploads/${saved.filename}`);
    writes.push({ filename: saved.filename, buffer: saved.buffer });
  }
  return { images, writes } as const;
}

function livePromotions(db: Database) {
  return db.promotions.filter((promotion) => promotion.active);
}

export function storefront() {
  return exclusive((db): Outcome<CatalogPage> => ({
    persist: false,
    value: {
      products: db.products.filter((product) => product.active),
      promotions: livePromotions(db),
    },
  }));
}

export function browseStore(query: string, category: string) {
  return exclusive((db): Outcome<CatalogPage> => ({
    persist: false,
    value: {
      products: filterCatalog(db.products, query, category),
      promotions: livePromotions(db),
    },
  }));
}

export function productView(id: string) {
  return exclusive((db): Outcome<ProductPageData> => {
    const promotions = livePromotions(db);
    const product = db.products.find((item) => item.id === id && item.active);
    if (!product) return { persist: false, value: { found: false } };
    const related = db.products
      .filter((item) => item.active && item.id !== product.id && item.category === product.category)
      .toSorted((left, right) => right.createdAt.localeCompare(left.createdAt))
      .slice(0, 4);
    return { persist: false, value: { found: true, product, related, promotions } };
  });
}

export function adminSnapshot() {
  return exclusive((db) => ({
    persist: false,
    value: {
      products: db.products,
      orders: db.orders,
      promotions: db.promotions,
      carts: db.carts.toSorted((left, right) => right.updatedAt.localeCompare(left.updatedAt)).slice(0, 40),
      finance: summarizeFinance(db.orders),
    },
  }));
}

export function createProduct(input: ProductInput) {
  return exclusive(async (db): Promise<Outcome<ProductSave>> => {
    const id = randomUUID();
    const gallery = resolveGallery(input, null, id);
    if ("error" in gallery) return { persist: false, value: { ok: false as const, error: gallery.error } };
    const product = productFromInput(input, gallery.images, "photo", id, new Date().toISOString(), null, 5, 0);
    if ("error" in product) return { persist: false, value: { ok: false as const, error: product.error } };
    for (const file of gallery.writes) await writeUpload(file.filename, file.buffer);
    db.products.unshift(product);
    return { persist: true, value: { ok: true as const, product } };
  });
}

export function updateProduct(id: string, input: ProductInput) {
  return exclusive(async (db): Promise<Outcome<ProductSave>> => {
    const current = db.products.find((product) => product.id === id);
    if (!current) return { persist: false, value: { ok: false as const, error: "Product not found." } };
    const previous = listedImages(current);
    const gallery = resolveGallery(input, current, id);
    if ("error" in gallery) return { persist: false, value: { ok: false as const, error: gallery.error } };
    const cover = gallery.images[0] ?? current.image;
    const imageMode = cover.startsWith("/uploads/") ? "photo" : current.imageMode;
    const next = productFromInput(
      input,
      gallery.images,
      imageMode,
      current.id,
      current.createdAt,
      imageMode === "crop" ? current.position : null,
      current.rating,
      current.reviews,
    );
    if ("error" in next) return { persist: false, value: { ok: false as const, error: next.error } };
    for (const file of gallery.writes) await writeUpload(file.filename, file.buffer);
    next.active = current.active;
    Object.assign(current, next);
    for (const src of previous) {
      if (!gallery.images.includes(src)) await removeUpload(src);
    }
    return { persist: true, value: { ok: true as const, product: current } };
  });
}

export function setProductActive(id: string, active: boolean) {
  return exclusive((db): Outcome<Ack> => {
    const product = db.products.find((item) => item.id === id);
    if (!product) return { persist: false, value: { ok: false as const, error: "Product not found." } };
    product.active = active;
    return { persist: true, value: { ok: true as const } };
  });
}

export function deleteProduct(id: string) {
  return exclusive(async (db): Promise<Outcome<Ack>> => {
    const product = db.products.find((item) => item.id === id);
    if (!product) return { persist: false, value: { ok: false as const, error: "Product not found." } };
    db.products = db.products.filter((item) => item.id !== id);
    db.promotions = db.promotions.map((promotion) => ({
      ...promotion,
      productIds: promotion.productIds.filter((productId) => productId !== id),
    }));
    for (const src of listedImages(product)) await removeUpload(src);
    return { persist: true, value: { ok: true as const } };
  });
}

function orderId() {
  return `EZ-${createHash("sha256").update(randomUUID()).digest("hex").slice(0, 8).toUpperCase()}`;
}

export function placeOrder(input: CheckoutInput) {
  return exclusive((db): Outcome<OrderSave> => {
    const name = cleanText(input.customerName, 80);
    const phone = cleanText(input.phone, 20);
    const city = cleanText(input.city, 60);
    const address = cleanText(input.address, 180);
    if (name.length < 2 || city.length < 2 || address.length < 5) {
      return { persist: false, value: { ok: false as const, error: "Add your name, city, and full address." } };
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return { persist: false, value: { ok: false as const, error: "Enter a valid phone number." } };
    }
    if (input.items.length < 1 || input.items.length > 30) {
      return { persist: false, value: { ok: false as const, error: "Your cart is empty." } };
    }
    const transactionId = cleanText(input.transactionId, 40).toUpperCase();
    const needsTransaction = input.payment !== "Cash on Delivery";
    if (needsTransaction && !/^[A-Z0-9-]{6,40}$/.test(transactionId)) {
      return { persist: false, value: { ok: false as const, error: "Enter the transaction ID from your JazzCash, Easypaisa, or card payment." } };
    }
    if (!needsTransaction && transactionId.length > 0 && !/^[A-Z0-9-]{4,40}$/.test(transactionId)) {
      return { persist: false, value: { ok: false as const, error: "Transaction ID can use letters, numbers, and dashes." } };
    }

    const items: StoreOrder["items"] = [];
    for (const line of input.items) {
      const product = db.products.find((item) => item.id === line.productId && item.active);
      const qty = Math.floor(line.qty);
      if (!product) {
        return { persist: false, value: { ok: false as const, error: "A product in your cart is no longer available." } };
      }
      if (qty < 1 || qty > 20 || qty > product.stock) {
        return { persist: false, value: { ok: false as const, error: `${product.name} does not have enough stock.` } };
      }
      product.stock -= qty;
      items.push({
        productId: product.id,
        name: product.name,
        category: product.category,
        price: sellingPrice(product, db.promotions),
        qty,
        image: product.image,
      });
    }

    const order: StoreOrder = {
      id: orderId(),
      createdAt: new Date().toISOString(),
      customerName: name,
      phone,
      city,
      address,
      payment: input.payment,
      transactionId,
      items,
      total: items.reduce((sum, item) => sum + item.price * item.qty, 0),
      status: "pending",
    };
    db.orders.unshift(order);
    const cartId = cleanText(input.cartId, 40);
    if (/^[a-zA-Z0-9-]{8,40}$/.test(cartId)) {
      const saved = db.carts.find((cart) => cart.id === cartId) ?? {
        id: cartId,
        updatedAt: order.createdAt,
        status: "open" as const,
        orderId: "",
        items: [],
      };
      saved.status = "ordered";
      saved.orderId = order.id;
      saved.updatedAt = order.createdAt;
      saved.items = items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        qty: item.qty,
        image: item.image,
      }));
      if (!db.carts.some((cart) => cart.id === cartId)) db.carts.unshift(saved);
    }
    return { persist: true, value: { ok: true as const, order } };
  });
}

export function setOrderStatus(id: string, status: OrderStatus) {
  return exclusive((db): Outcome<Ack> => {
    const order = db.orders.find((item) => item.id === id);
    if (!order) return { persist: false, value: { ok: false as const, error: "Order not found." } };
    if (order.status === status) return { persist: false, value: { ok: true as const } };
    if (status === "cancelled") {
      for (const item of order.items) {
        const product = db.products.find((entry) => entry.id === item.productId);
        if (product) product.stock += item.qty;
      }
    }
    if (order.status === "cancelled" && status !== "cancelled") {
      for (const item of order.items) {
        const product = db.products.find((entry) => entry.id === item.productId);
        if (!product || product.stock < item.qty) {
          return { persist: false, value: { ok: false as const, error: "Not enough stock to reopen this order." } };
        }
      }
      for (const item of order.items) {
        const product = db.products.find((entry) => entry.id === item.productId);
        if (product) product.stock -= item.qty;
      }
    }
    order.status = status;
    return { persist: true, value: { ok: true as const } };
  });
}

export function createPromotion(input: PromotionInput) {
  return exclusive((db): Outcome<Ack> => {
    const title = cleanText(input.title, 60);
    const detail = cleanText(input.detail, 140);
    if (title.length < 2) return { persist: false, value: { ok: false as const, error: "Give the deal, offer, or sale a name." } };
    if (!Number.isInteger(input.discountPercent) || input.discountPercent < 0 || input.discountPercent > 90) {
      return { persist: false, value: { ok: false as const, error: "Discount must be between 0 and 90 percent." } };
    }
    if (input.kind !== "offer" && input.discountPercent < 1) {
      return { persist: false, value: { ok: false as const, error: "A deal or sale needs a discount of at least 1%." } };
    }
    const productIds = [...new Set(input.productIds)].filter((id) => db.products.some((product) => product.id === id)).slice(0, 12);
    if (input.kind !== "offer" && productIds.length < 1) {
      return { persist: false, value: { ok: false as const, error: "Choose at least one product." } };
    }
    db.promotions.unshift({
      id: randomUUID(),
      kind: input.kind,
      title,
      detail,
      discountPercent: input.discountPercent,
      productIds,
      active: true,
      createdAt: new Date().toISOString(),
    });
    return { persist: true, value: { ok: true as const } };
  });
}

export function setPromotionActive(id: string, active: boolean) {
  return exclusive((db): Outcome<Ack> => {
    const promotion = db.promotions.find((item) => item.id === id);
    if (!promotion) return { persist: false, value: { ok: false as const, error: "Promotion not found." } };
    promotion.active = active;
    return { persist: true, value: { ok: true as const } };
  });
}

export function deletePromotion(id: string) {
  return exclusive((db): Outcome<Ack> => {
    if (!db.promotions.some((item) => item.id === id)) {
      return { persist: false, value: { ok: false as const, error: "Promotion not found." } };
    }
    db.promotions = db.promotions.filter((item) => item.id !== id);
    return { persist: true, value: { ok: true as const } };
  });
}

export function editStore<T>(work: (db: Database) => Outcome<T> | Promise<Outcome<T>>) {
  return exclusive(work);
}

export function setOrderTransaction(id: string, transactionId: string) {
  return exclusive((db): Outcome<Ack> => {
    const order = db.orders.find((item) => item.id === id);
    if (!order) return { persist: false, value: { ok: false as const, error: "Order not found." } };
    const clean = cleanText(transactionId, 40).toUpperCase();
    if (clean.length > 0 && !/^[A-Z0-9-]{4,40}$/.test(clean)) {
      return { persist: false, value: { ok: false as const, error: "Use 4–40 letters, numbers, or dashes." } };
    }
    order.transactionId = clean;
    return { persist: true, value: { ok: true as const } };
  });
}

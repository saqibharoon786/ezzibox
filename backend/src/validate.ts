import {
  isOrderStatus,
  isPaymentMethod,
  isPromotionKind,
  isStoreCategory,
  type CheckoutInput,
  type GalleryItem,
  type ProductInput,
  type PromotionInput,
} from "../../shared/store";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function whole(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : Number.NaN;
}

function isPlainRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

function record(input: unknown): Record<string, unknown> {
  if (!isPlainRecord(input)) throw new Error("Invalid request.");
  return input;
}

function field(data: Record<string, unknown>, key: string) {
  return data[key];
}

function galleryItem(input: unknown): GalleryItem {
  const data = record(input);
  const kind = text(field(data, "kind"));
  if (kind === "existing") {
    const src = text(field(data, "src"));
    if (!src.startsWith("/")) throw new Error("One of the photos is invalid.");
    return { kind: "existing", src };
  }
  if (kind === "new") {
    const dataUrl = text(field(data, "dataUrl"));
    if (!/^data:image\/(jpeg|png|webp);base64,/i.test(dataUrl)) throw new Error("Use a JPG, PNG, or WebP image.");
    return { kind: "new", dataUrl };
  }
  throw new Error("Use a JPG, PNG, or WebP image.");
}

function gallery(input: unknown) {
  if (!Array.isArray(input) || input.length < 1) throw new Error("Add at least one product photo.");
  if (input.length > 8) throw new Error("You can upload up to 8 photos.");
  return input.map(galleryItem);
}

export function productSaveInput(input: unknown) {
  const data = record(input);
  const category = text(field(record(field(data, "product")), "category"));
  if (!isStoreCategory(category)) throw new Error("Choose a store category.");
  const productData = record(field(data, "product"));
  const product: ProductInput = {
    name: text(field(productData, "name")),
    category,
    price: whole(field(productData, "price")),
    compareAt: whole(field(productData, "compareAt")),
    stock: whole(field(productData, "stock")),
    description: text(field(productData, "description")),
    badge: text(field(productData, "badge")),
    gallery: gallery(field(productData, "gallery")),
  };
  return { id: text(field(data, "id")), product };
}

export function checkoutInput(input: unknown): CheckoutInput {
  const data = record(input);
  const payment = text(field(data, "payment"));
  if (!isPaymentMethod(payment)) throw new Error("Choose a payment method.");
  const items = field(data, "items");
  if (!Array.isArray(items)) throw new Error("Your cart is empty.");
  return {
    customerName: text(field(data, "customerName")),
    phone: text(field(data, "phone")),
    city: text(field(data, "city")),
    address: text(field(data, "address")),
    payment,
    transactionId: text(field(data, "transactionId")),
    cartId: text(field(data, "cartId")).slice(0, 40),
    items: items.map((item) => {
      const line = record(item);
      return { productId: text(field(line, "productId")), qty: whole(field(line, "qty")) };
    }),
  };
}

export function promotionInput(input: unknown): PromotionInput {
  const data = record(input);
  const kind = text(field(data, "kind"));
  if (!isPromotionKind(kind)) throw new Error("Choose a deal, offer, or sale.");
  const productIds = field(data, "productIds");
  if (!Array.isArray(productIds)) throw new Error("Choose products for this promotion.");
  return {
    kind,
    title: text(field(data, "title")),
    detail: text(field(data, "detail")),
    discountPercent: whole(field(data, "discountPercent")),
    productIds: productIds.map((id) => text(id)).filter((id) => id.length > 0).slice(0, 12),
  };
}

export function cartInput(input: unknown) {
  const data = record(input);
  const items = field(data, "items");
  if (!Array.isArray(items)) throw new Error("Your cart is empty.");
  return {
    id: text(field(data, "id")).slice(0, 40),
    items: items.slice(0, 30).map((item) => {
      const line = record(item);
      return { productId: text(field(line, "productId")), qty: whole(field(line, "qty")) };
    }),
  };
}
export function loginInput(input: unknown) {
  const data = record(input);
  return { username: text(field(data, "username")), password: text(field(data, "password")) };
}

export function idInput(input: unknown) {
  return text(field(record(input), "id"));
}

export function activeInput(input: unknown) {
  const data = record(input);
  return { id: text(field(data, "id")), active: field(data, "active") === true };
}

export function transactionInput(input: unknown) {
  const data = record(input);
  return { id: text(field(data, "id")), transactionId: text(field(data, "transactionId")) };
}

export function statusInput(input: unknown) {
  const data = record(input);
  const status = text(field(data, "status"));
  if (!isOrderStatus(status)) throw new Error("Unknown order status.");
  return { id: text(field(data, "id")), status };
}

export function browseInput(input: URLSearchParams) {
  const category = input.get("category") ?? "";
  return {
    q: (input.get("q") ?? "").slice(0, 80),
    category: isStoreCategory(category) ? category : "",
  };
}

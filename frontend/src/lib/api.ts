import type { CheckoutInput, FinanceSummary, ProductInput, StoreCart, StoreOrder, StoreProduct, StorePromotion } from "@/types/store";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function messageOf(body: unknown) {
  if (isRecord(body) && typeof body["error"] === "string") return body["error"];
  return "Request failed.";
}

async function request<T>(path: string, guard: (value: unknown) => value is T, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "content-type": "application/json" },
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || !guard(body)) throw new Error(messageOf(body));
  return body;
}

function isCatalog(value: unknown): value is { products: StoreProduct[]; promotions: StorePromotion[] } {
  return isRecord(value) && Array.isArray(value["products"]) && Array.isArray(value["promotions"]);
}

function isSession(value: unknown): value is { authenticated: boolean } {
  return isRecord(value) && typeof value["authenticated"] === "boolean";
}

function isAck(value: unknown): value is { ok: true } | { ok: false; error: string } {
  if (!isRecord(value)) return false;
  if (value["ok"] === true) return true;
  return value["ok"] === false && typeof value["error"] === "string";
}

function isProductSave(value: unknown): value is { ok: true; product: StoreProduct } | { ok: false; error: string } {
  if (!isRecord(value)) return false;
  if (value["ok"] === true && isRecord(value["product"]) && typeof value["product"]["id"] === "string") return true;
  return value["ok"] === false && typeof value["error"] === "string";
}

function isOrderSave(value: unknown): value is { ok: true; order: StoreOrder } | { ok: false; error: string } {
  if (!isRecord(value)) return false;
  if (value["ok"] === true && isRecord(value["order"]) && typeof value["order"]["id"] === "string") return true;
  return value["ok"] === false && typeof value["error"] === "string";
}

function isDashboard(
  value: unknown,
): value is { products: StoreProduct[]; orders: StoreOrder[]; promotions: StorePromotion[]; carts: StoreCart[]; finance: FinanceSummary } {
  return (
    isRecord(value) &&
    Array.isArray(value["products"]) &&
    Array.isArray(value["orders"]) &&
    Array.isArray(value["promotions"]) &&
    Array.isArray(value["carts"]) &&
    isRecord(value["finance"])
  );
}

function isCartSave(value: unknown): value is { ok: true; cart: StoreCart | null } | { ok: false; error: string } {
  if (!isRecord(value)) return false;
  if (value["ok"] === false && typeof value["error"] === "string") return true;
  if (value["ok"] !== true) return false;
  const cart = value["cart"];
  return cart === null || (isRecord(cart) && Array.isArray(cart["items"]));
}

function isProductView(
  value: unknown,
): value is
  | { found: false }
  | { found: true; product: StoreProduct; related: StoreProduct[]; promotions: StorePromotion[] } {
  if (!isRecord(value)) return false;
  if (value["found"] === false) return true;
  return value["found"] === true && isRecord(value["product"]) && Array.isArray(value["related"]) && Array.isArray(value["promotions"]);
}

function post(path: string, body: unknown) {
  return { method: "POST", body: JSON.stringify(body) };
}

export function getCatalog() {
  return request("/api/catalog", isCatalog);
}

export function browseCatalog(input: { data: { q: string; category: string } }) {
  const params = new URLSearchParams();
  if (input.data.q) params.set("q", input.data.q);
  if (input.data.category) params.set("category", input.data.category);
  const query = params.size > 0 ? `?${params.toString()}` : "";
  return request(`/api/shop${query}`, isCatalog);
}

export function getProduct(input: { data: { id: string } }) {
  return request(`/api/products/${encodeURIComponent(input.data.id)}`, isProductView);
}

export function getAdminSession() {
  return request("/api/session", isSession);
}

export function loginAdmin(input: { data: { username: string; password: string } }) {
  return request("/api/login", isAck, post("/api/login", input.data));
}

export function logoutAdmin() {
  return request("/api/logout", isAck, post("/api/logout", {}));
}

export function getAdminDashboard() {
  return request("/api/admin", isDashboard);
}

export function saveProduct(input: { data: { id: string; product: ProductInput } }) {
  return request("/api/admin/products", isProductSave, post("/api/admin/products", input.data));
}

export function changeProductActive(input: { data: { id: string; active: boolean } }) {
  return request("/api/admin/products/active", isAck, post("/api/admin/products/active", input.data));
}

export function removeProduct(input: { data: { id: string } }) {
  return request("/api/admin/products/delete", isAck, post("/api/admin/products/delete", input.data));
}

export function checkout(input: { data: CheckoutInput }) {
  return request("/api/checkout", isOrderSave, post("/api/checkout", input.data));
}

export function syncCart(input: { data: { id: string; items: Array<{ productId: string; qty: number }> } }) {
  return request("/api/cart", isCartSave, post("/api/cart", input.data));
}

export function savePromotion(input: { data: import("@/types/store").PromotionInput }) {
  return request("/api/admin/promotions", isAck, post("/api/admin/promotions", input.data));
}

export function changePromotionActive(input: { data: { id: string; active: boolean } }) {
  return request("/api/admin/promotions/active", isAck, post("/api/admin/promotions/active", input.data));
}

export function removePromotion(input: { data: { id: string } }) {
  return request("/api/admin/promotions/delete", isAck, post("/api/admin/promotions/delete", input.data));
}

export function saveOrderTransaction(input: { data: { id: string; transactionId: string } }) {
  return request("/api/admin/orders/transaction", isAck, post("/api/admin/orders/transaction", input.data));
}

export function changeOrderStatus(input: { data: { id: string; status: string } }) {
  return request("/api/admin/orders/status", isAck, post("/api/admin/orders/status", input.data));
}

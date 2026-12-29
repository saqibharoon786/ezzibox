export type CropPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export const STORE_CATEGORIES = ["Home Decorations", "Watches", "Underwear"] as const;

export const PAYMENT_METHODS = ["Cash on Delivery", "JazzCash", "Easypaisa", "Card"] as const;

export const ORDER_STATUSES = ["pending", "paid", "shipped", "cancelled"] as const;

export const PROMOTION_KINDS = ["deal", "offer", "sale"] as const;

export type StoreCategory = (typeof STORE_CATEGORIES)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PromotionKind = (typeof PROMOTION_KINDS)[number];

export function isStoreCategory(value: string): value is StoreCategory {
  return STORE_CATEGORIES.some((category) => category === value);
}

export function isPaymentMethod(value: string): value is PaymentMethod {
  return PAYMENT_METHODS.some((method) => method === value);
}

export function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

export function isPromotionKind(value: string): value is PromotionKind {
  return PROMOTION_KINDS.some((kind) => kind === value);
}

export type StoreProduct = {
  id: string;
  name: string;
  category: StoreCategory;
  price: number;
  compareAt: number;
  image: string;
  images: string[];
  imageMode: "crop" | "photo";
  position: CropPosition | null;
  rating: number;
  reviews: number;
  badge: string | null;
  stock: number;
  description: string;
  active: boolean;
  createdAt: string;
};

export type OrderItem = {
  productId: string;
  name: string;
  category: string;
  price: number;
  qty: number;
  image: string;
};

export type StoreOrder = {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  payment: PaymentMethod;
  transactionId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
};

export type StorePromotion = {
  id: string;
  kind: PromotionKind;
  title: string;
  detail: string;
  discountPercent: number;
  productIds: string[];
  active: boolean;
  createdAt: string;
};

export type FinanceSummary = {
  sales: number;
  collected: number;
  awaiting: number;
  orders: number;
  units: number;
  average: number;
  today: number;
  byCategory: Array<{ category: string; total: number; units: number }>;
  byPayment: Array<{ payment: string; total: number; orders: number }>;
};

export type GalleryItem =
  | { kind: "existing"; src: string }
  | { kind: "new"; dataUrl: string };

export type ProductInput = {
  name: string;
  category: StoreCategory;
  price: number;
  compareAt: number;
  stock: number;
  description: string;
  badge: string;
  gallery: GalleryItem[];
};

export type PromotionInput = {
  kind: PromotionKind;
  title: string;
  detail: string;
  discountPercent: number;
  productIds: string[];
};

export type CheckoutInput = {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  payment: PaymentMethod;
  transactionId: string;
  cartId: string;
  items: Array<{ productId: string; qty: number }>;
};

export type StoreCartItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
};

export type StoreCart = {
  id: string;
  updatedAt: string;
  status: "open" | "ordered";
  orderId: string;
  items: StoreCartItem[];
};

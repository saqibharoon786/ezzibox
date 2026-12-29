import type { CropPosition } from "./store";

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  image: string;
  position: CropPosition;
  price: number;
  compareAt: number;
  rating: number;
  reviews: number;
  badge?: string;
  featured: "bestseller" | "deal";
};

export const catalog: CatalogProduct[] = [
  {
    id: "wall-clock",
    name: "Black & Gold Wall Clock",
    category: "Home Decorations",
    image: "/images/home-decor-grid.png",
    position: "top-left",
    price: 4990,
    compareAt: 7990,
    rating: 5,
    reviews: 128,
    badge: "Bestseller",
    featured: "bestseller",
  },
  {
    id: "amber-vase",
    name: "Amber Glass Flower Vase",
    category: "Home Decorations",
    image: "/images/home-decor-grid.png",
    position: "top-right",
    price: 3490,
    compareAt: 4490,
    rating: 4,
    reviews: 76,
    featured: "bestseller",
  },
  {
    id: "candle-lantern",
    name: "Decorative Candle Lantern",
    category: "Home Decorations",
    image: "/images/home-decor-grid.png",
    position: "bottom-left",
    price: 2290,
    compareAt: 3490,
    rating: 5,
    reviews: 94,
    badge: "Deal",
    featured: "deal",
  },
  {
    id: "plant-shelves",
    name: "Floating Shelves with Plants",
    category: "Home Decorations",
    image: "/images/home-decor-grid.png",
    position: "bottom-right",
    price: 5490,
    compareAt: 7490,
    rating: 4,
    reviews: 61,
    featured: "bestseller",
  },
  {
    id: "black-chronograph",
    name: "Black Chronograph Watch",
    category: "Watches",
    image: "/images/watches-grid.png",
    position: "top-left",
    price: 8990,
    compareAt: 12990,
    rating: 5,
    reviews: 214,
    badge: "Hot",
    featured: "bestseller",
  },
  {
    id: "blue-dial",
    name: "Blue Dial Silver Watch",
    category: "Watches",
    image: "/images/watches-grid.png",
    position: "top-right",
    price: 6490,
    compareAt: 8990,
    rating: 4,
    reviews: 143,
    badge: "Deal",
    featured: "deal",
  },
  {
    id: "gold-chronograph",
    name: "Gold-Tone Chronograph Watch",
    category: "Watches",
    image: "/images/watches-grid.png",
    position: "bottom-left",
    price: 9990,
    compareAt: 14990,
    rating: 5,
    reviews: 88,
    featured: "bestseller",
  },
  {
    id: "sport-watch",
    name: "Black Sport Watch",
    category: "Watches",
    image: "/images/watches-grid.png",
    position: "bottom-right",
    price: 5990,
    compareAt: 8490,
    rating: 4,
    reviews: 157,
    badge: "Deal",
    featured: "deal",
  },
  {
    id: "black-boxers",
    name: "Black Boxer Briefs, 3 Pack",
    category: "Underwear",
    image: "/images/underwear-grid.png",
    position: "top-left",
    price: 1890,
    compareAt: 2490,
    rating: 5,
    reviews: 302,
    badge: "New",
    featured: "bestseller",
  },
  {
    id: "gray-boxers",
    name: "Heather Gray Boxer Briefs",
    category: "Underwear",
    image: "/images/underwear-grid.png",
    position: "top-right",
    price: 1290,
    compareAt: 1790,
    rating: 4,
    reviews: 186,
    featured: "bestseller",
  },
  {
    id: "navy-boxers",
    name: "Navy Boxer Briefs, 3 Pack",
    category: "Underwear",
    image: "/images/underwear-grid.png",
    position: "bottom-left",
    price: 1690,
    compareAt: 2290,
    rating: 5,
    reviews: 121,
    badge: "Deal",
    featured: "deal",
  },
  {
    id: "black-briefs",
    name: "Classic Black Briefs, 2 Pack",
    category: "Underwear",
    image: "/images/underwear-grid.png",
    position: "bottom-right",
    price: 990,
    compareAt: 1490,
    rating: 4,
    reviews: 97,
    featured: "bestseller",
  },
];

export const bestsellers = catalog.filter((product) => product.featured === "bestseller");
export const deals = catalog.filter((product) => product.featured === "deal");

export const collections = [
  {
    id: "home-decor",
    title: "Home Decorations",
    subtitle: "Stylish Living",
    image: "/images/home-decor-grid.png",
  },
  {
    id: "watches",
    title: "Watches",
    subtitle: "Timeless Elegance",
    image: "/images/watches-grid.png",
  },
  {
    id: "underwear",
    title: "Underwear",
    subtitle: "All-Day Comfort",
    image: "/images/underwear-grid.png",
  },
] as const;

export const reviews = [
  {
    name: "Ayesha Khan",
    city: "Lahore",
    product: "Black & Gold Wall Clock",
    rating: 5,
    quote: "Looks even better in the living room than in the photos. Packed carefully and here in two days.",
  },
  {
    name: "Hamza Raza",
    city: "Karachi",
    product: "Black Chronograph Watch",
    rating: 5,
    quote: "Solid weight, clean dial, and the strap sits right. Exactly the everyday watch I was after.",
  },
  {
    name: "Sara Malik",
    city: "Islamabad",
    product: "Black Boxer Briefs, 3 Pack",
    rating: 4,
    quote: "Soft fabric, true to size, and the pack is actually worth the price. Will reorder.",
  },
];

export const footerShop = [
  { label: "Home Decorations", href: "/shop?category=Home%20Decorations" },
  { label: "Watches", href: "/shop?category=Watches" },
  { label: "Underwear", href: "/shop?category=Underwear" },
  { label: "Today's Deals", href: "/#deals" },
  { label: "Bestsellers", href: "/shop" },
];

export const footerHelp = [
  { label: "Track Order", href: "#contact" },
  { label: "Shipping & Delivery", href: "#contact" },
  { label: "Returns within 7 Days", href: "#contact" },
  { label: "Help Center", href: "#contact" },
  { label: "Contact Us", href: "#contact" },
];

export const paymentMethods = ["Cash on Delivery", "Visa", "Mastercard", "JazzCash", "Easypaisa"];

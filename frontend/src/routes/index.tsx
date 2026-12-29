import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Crown,
  Gift,
  Grid2X2,
  Headphones,
  Home,
  Info,
  LogIn,
  Mail,
  Menu,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  Watch,
  type LucideIcon,
} from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { ProductCrop, ProductImage, type CropPosition } from "@/components/product-crop";
import { SiteFooter, StoreSections } from "@/components/store-sections";
import { WhatsAppButton } from "@/components/whatsapp";
import { useCart } from "@/lib/cart";
import { leadOffer, presentProduct } from "@/lib/pricing";
import { getAdminSession, getCatalog } from "@/lib/api";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [catalog, session] = await Promise.all([getCatalog(), getAdminSession()]);
    return { products: catalog.products, promotions: catalog.promotions, signedIn: session.authenticated };
  },
  head: () => ({
    meta: [
      { title: "Ezzibox | Shop Smart. Live Better." },
      {
        name: "description",
        content: "Explore home décor, watches and everyday essentials at Ezzibox.",
      },
      { property: "og:title", content: "Ezzibox | Shop Smart. Live Better." },
      {
        property: "og:description",
        content: "Explore home décor, watches and everyday essentials at Ezzibox.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type ProductTile = {
  label: string;
  position: CropPosition;
};

type StoreCategory = {
  id: string;
  title: string;
  subtitle: string;
  shortTitle: string;
  image: string;
  icon: LucideIcon;
  previewPosition: CropPosition;
  products: ProductTile[];
};

const categories: StoreCategory[] = [
  {
    id: "home-decor",
    title: "Home Decorations",
    shortTitle: "Home Decorations",
    subtitle: "Stylish Living",
    image: "/images/home-decor-grid.png",
    icon: Home,
    previewPosition: "top-left",
    products: [
      { label: "Black and gold wall clock", position: "top-left" },
      { label: "Amber glass vase with flowers", position: "top-right" },
      { label: "Decorative candle lantern", position: "bottom-left" },
      { label: "Floating shelves with plants", position: "bottom-right" },
    ],
  },
  {
    id: "watches",
    title: "Watches",
    shortTitle: "Watches",
    subtitle: "Timeless Elegance",
    image: "/images/watches-grid.png",
    icon: Watch,
    previewPosition: "top-left",
    products: [
      { label: "Black chronograph watch", position: "top-left" },
      { label: "Blue dial silver watch", position: "top-right" },
      { label: "Gold-tone chronograph watch", position: "bottom-left" },
      { label: "Black sport watch", position: "bottom-right" },
    ],
  },
  {
    id: "underwear",
    title: "Underwear",
    shortTitle: "Underwear",
    subtitle: "All-Day Comfort",
    image: "/images/underwear-grid.png",
    icon: Shirt,
    previewPosition: "top-left",
    products: [
      { label: "Black boxer briefs", position: "top-left" },
      { label: "Gray boxer briefs", position: "top-right" },
      { label: "Navy boxer briefs", position: "bottom-left" },
      { label: "Black briefs", position: "bottom-right" },
    ],
  },
];

const navigation = [
  { label: "Home", href: "/", icon: Home },
  { label: "Categories", href: "/shop", icon: Grid2X2, dropdown: true },
  { label: "Deals", href: "/#deals", icon: null, hot: true },
  { label: "Offers", href: "/#offers", icon: Gift },
  { label: "Our Collection", href: "/shop", icon: Star },
  { label: "About Us", href: "/#about", icon: Info },
  { label: "Contact", href: "/#contact", icon: Mail },
] as const;

function SearchBox({ className = "" }: { className?: string }) {
  return (
    <form
      action="/shop"
      className={`flex h-12 min-w-0 items-center rounded-full border border-border bg-background pl-5 shadow-sm ${className}`}
      method="get"
    >
      <input
        aria-label="Search for products"
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
        name="q"
        placeholder="Search for products..."
        type="search"
      />
      <button
        aria-label="Search"
        className="mr-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-navy text-primary-foreground transition-colors hover:bg-brand-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        type="submit"
      >
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  );
}

function Index() {
  const { products: catalogProducts, promotions, signedIn } = Route.useLoaderData();
  const products = catalogProducts.map((product) => presentProduct(product, promotions));
  const offer = leadOffer(promotions);
  const cart = useCart();
  const accountHref = signedIn ? "/admin" : "/admin/login";
  const accountLabel = signedIn ? "Dashboard" : "Login";

  return (
    <div id="top" className="min-h-screen overflow-hidden bg-background text-foreground">
      <header>
        <div className="bg-brand-navy text-primary-foreground">
          <div className="mx-auto flex max-w-[1540px] items-center justify-between gap-4 px-4 py-2 text-xs font-medium sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-6 lg:gap-16">
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <Truck aria-hidden="true" className="size-5" />
                <span>Free Shipping Across Pakistan</span>
              </span>
              <span className="hidden items-center gap-2 whitespace-nowrap sm:inline-flex">
                <ShieldCheck aria-hidden="true" className="size-5" />
                <span>Secure &amp; Easy Payments</span>
              </span>
              <span className="hidden items-center gap-2 whitespace-nowrap md:inline-flex">
                <Headphones aria-hidden="true" className="size-5" />
                <span>24/7 Customer Support</span>
              </span>
            </div>
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <a className="transition-colors hover:text-brand-gold" href="#contact">Track Order</a>
              <span className="opacity-60">|</span>
              <a className="transition-colors hover:text-brand-gold" href="#contact">Help</a>
              <span className="opacity-60">|</span>
              <a className="transition-colors hover:text-brand-gold" href="#contact">Contact</a>
            </div>
          </div>
        </div>

        <div className="border-b border-border bg-background/95">
          <div className="mx-auto max-w-[1540px] px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4 lg:gap-8">
              <a aria-label="Ezzibox home" className="flex shrink-0 items-center gap-3" href="#top">
                <BrandMark />
                <span className="flex flex-col leading-none">
                  <span className="text-[2rem] font-black tracking-[-0.07em] text-brand-navy sm:text-[2.5rem]">
                    Ezzibox
                  </span>
                  <span className="pl-1 text-[11px] font-semibold tracking-wide text-foreground sm:text-xs">
                    Shop Smart. Live Better.
                  </span>
                </span>
              </a>

              <SearchBox className="hidden flex-1 md:flex" />

              <div className="ml-auto hidden shrink-0 items-center gap-3 text-sm font-semibold md:flex lg:gap-5">
                <a
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-gold px-5 text-sm font-bold text-brand-navy shadow-sm transition-colors hover:bg-brand-navy hover:text-brand-gold"
                  href={accountHref}
                >
                  <LogIn aria-hidden="true" className="size-4" />
                  {accountLabel}
                </a>
                <span aria-hidden="true" className="h-9 border-l border-border" />
                <a aria-label={`Cart, ${cart.count} items`} className="relative flex items-center gap-2" href="/cart">
                  <ShoppingCart aria-hidden="true" className="size-7 fill-brand-navy text-brand-navy" />
                  <span>Cart</span>
                  <span className="absolute -right-2 -top-3 inline-flex size-6 items-center justify-center rounded-full bg-brand-blue text-xs font-bold text-primary-foreground">
                    {cart.count}
                  </span>
                </a>
              </div>

              <div className="ml-auto flex items-center gap-3 md:hidden">
                <a
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-gold px-3 text-xs font-bold text-brand-navy"
                  href={accountHref}
                >
                  <LogIn aria-hidden="true" className="size-4" />
                  {accountLabel}
                </a>
                <a className="relative" href="/cart">
                  <ShoppingCart aria-label={`Cart, ${cart.count} items`} className="size-6 text-brand-navy" />
                  <span className="absolute -right-2 -top-2 inline-flex size-4 items-center justify-center rounded-full bg-brand-blue text-[10px] font-bold text-primary-foreground">
                    {cart.count}
                  </span>
                </a>
                <Menu aria-hidden="true" className="size-6 text-brand-navy" />
              </div>
            </div>

            <SearchBox className="mt-3 md:hidden" />
          </div>
        </div>

        <nav aria-label="Main navigation" className="relative z-10 border-b border-border bg-surface-soft shadow-sm">
          <div className="mx-auto flex max-w-[1540px] items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6 lg:gap-4 lg:px-8">
            <a
              className="inline-flex h-11 shrink-0 items-center gap-3 rounded-full bg-brand-blue px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-brand-navy"
              href="/shop"
            >
              <Menu aria-hidden="true" className="size-5" />
              <span>All Categories</span>
              <ChevronDown aria-hidden="true" className="size-4" />
            </a>
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  className={`relative inline-flex h-11 shrink-0 items-center gap-2 px-3 text-sm font-semibold transition-colors hover:text-brand-blue ${
                    item.label === "Home" ? "text-brand-blue" : "text-foreground"
                  }`}
                  href={item.href}
                  key={item.label}
                >
                  {Icon ? <Icon aria-hidden="true" className="size-5" /> : null}
                  <span>{item.label}</span>
                  {"dropdown" in item && item.dropdown ? (
                    <ChevronDown aria-hidden="true" className="size-4" />
                  ) : null}
                  {"hot" in item && item.hot ? (
                    <span className="absolute -right-2 -top-0.5 rounded-full bg-destructive px-1.5 py-0.5 text-[9px] font-bold text-destructive-foreground">
                      Hot
                    </span>
                  ) : null}
                  {item.label === "Home" ? (
                    <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-brand-blue" />
                  ) : null}
                </a>
              );
            })}
          </div>
        </nav>
      </header>

      <main>
        <section
          aria-label="Ezzibox featured collection"
          className="relative isolate flex h-[430px] items-center overflow-hidden bg-brand-navy sm:h-[390px] lg:h-[360px]"
        >
          <img
            alt="A refined living room display featuring home décor, watches and everyday essentials"
            className="absolute inset-0 -z-20 size-full object-cover object-[65%_center] sm:object-center"
            fetchPriority="high"
            height={688}
            src="/images/ezzibox-hero.png"
            width={2048}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/90 via-background/72 to-transparent sm:from-background/90 sm:via-background/45 sm:to-transparent" />
          <div className="mx-auto flex w-full max-w-[1540px] px-5 sm:px-8 lg:px-10">
            <div className="max-w-[510px] rounded-3xl bg-background/75 p-4 shadow-lg shadow-brand-navy/10 backdrop-blur-sm sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-0">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand-blue px-4 py-1.5 text-xs font-bold text-primary-foreground shadow-sm">
                <Crown aria-hidden="true" className="size-4" />
                Premium Lifestyle Store
              </span>
              <h1 className="text-5xl font-black italic leading-[0.94] tracking-[-0.055em] text-brand-navy sm:text-6xl lg:text-7xl">
                Ezzibox
              </h1>
              <p className="mt-1 text-[1.45rem] font-extrabold italic leading-tight tracking-[-0.04em] text-brand-navy sm:text-3xl">
                Shop Smart. <span className="text-brand-blue">Live Better.</span>
              </p>
              <p className="mt-3 max-w-[420px] text-sm font-medium leading-6 text-foreground sm:text-base">
                Discover the perfect blend of style and comfort with our Home Decorations, Watches &amp; Underwear.
              </p>
              <a
                className="mt-4 inline-flex h-11 items-center gap-3 rounded-full bg-brand-blue px-7 text-sm font-bold text-primary-foreground shadow-md shadow-brand-blue/20 transition-transform hover:-translate-y-0.5 hover:bg-brand-navy focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                href="/shop"
              >
                Shop Now
                <ArrowRight aria-hidden="true" className="size-5" />
              </a>
            </div>
          </div>
          <div className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 sm:flex">
            <span className="size-2.5 rounded-full bg-brand-blue" />
            <span className="size-2.5 rounded-full bg-brand-navy/20" />
            <span className="size-2.5 rounded-full bg-brand-navy/20" />
          </div>
          <div className="absolute right-8 top-8 hidden max-w-64 text-right text-3xl font-semibold italic leading-[1.05] text-primary-foreground drop-shadow-lg lg:block">
            Better Choices.
            <br />
            Brighter Life.
            <span className="ml-auto mt-2 block h-1 w-20 rotate-[-12deg] rounded-full bg-brand-gold" />
          </div>
        </section>

        <section aria-label="Shop categories and special offer" className="mx-auto grid max-w-[1540px] grid-cols-2 gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[1fr_1fr_1fr_1.9fr] lg:gap-4 lg:px-8 lg:py-4">
          {categories.map((category) => (
            <a
              className="group flex min-h-28 items-center gap-2 overflow-hidden rounded-2xl border border-border bg-surface-soft p-2 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:shadow-md sm:gap-3 sm:p-3"
              href={`/shop?category=${encodeURIComponent(category.title)}`}
              key={category.id}
            >
              <ProductCrop
                alt={category.shortTitle}
                className="w-[42%] max-w-24 shrink-0 rounded-xl sm:w-24"
                position={category.previewPosition}
                src={category.image}
              />
              <span className="min-w-0">
                <span className="block text-xs font-bold leading-tight text-brand-navy sm:text-sm">
                  {category.shortTitle}
                </span>
                <span className="mt-1 block text-[10px] font-medium text-muted-foreground sm:text-xs">
                  {category.subtitle}
                </span>
              </span>
            </a>
          ))}

          <div id="offers" className="col-span-2 flex min-h-28 items-center justify-between overflow-hidden rounded-2xl bg-brand-navy px-4 py-3 text-primary-foreground shadow-md sm:px-6 lg:col-span-1 lg:px-8">
            <div className="relative flex shrink-0 items-center justify-center">
              <span className="absolute size-20 rounded-full bg-brand-blue/25 blur-xl" />
              <Gift aria-hidden="true" className="relative size-16 text-brand-blue sm:size-[4.5rem]" />
              <Sparkles aria-hidden="true" className="absolute -right-2 -top-1 size-5 text-brand-gold" />
            </div>
            <div className="ml-3 flex-1 text-right sm:text-left">
              <p className="text-sm font-bold sm:text-xl">{offer ? offer.title : "Exclusive Deals"}</p>
              <p className="text-sm font-semibold sm:text-xl">
                {offer && offer.discountPercent > 0 ? (
                  <>
                    Up to <span className="text-2xl font-black italic text-brand-gold sm:text-3xl">{offer.discountPercent}% OFF</span>
                  </>
                ) : offer ? (
                  offer.detail || "Live now"
                ) : (
                  <>
                    Up to <span className="text-2xl font-black italic text-brand-gold sm:text-3xl">50% OFF</span>
                  </>
                )}
              </p>
              <a
                className="mt-1 inline-flex items-center gap-2 rounded-full bg-background px-4 py-1 text-xs font-bold text-brand-navy transition-colors hover:bg-brand-gold"
                href="/#deals"
              >
                Grab Offer <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
        </section>

        <section aria-label="Our shopping benefits" className="border-y border-border bg-surface-soft">
          <div className="mx-auto grid max-w-[1540px] grid-cols-2 gap-y-3 px-4 py-3 sm:px-6 md:grid-cols-3 lg:grid-cols-5 lg:px-8">
            <Benefit icon={Truck} title="Free Shipping" detail="All Over Pakistan" />
            <Benefit icon={ShieldCheck} title="Secure Payments" detail="100% Safe & Secure" />
            <Benefit icon={Headphones} title="24/7 Customer Support" detail="Always Here to Help" />
            <Benefit icon={ArrowLeftRight} title="Easy Returns" detail="Within 7 Days" />
            <Benefit icon={BadgeCheck} title="Trusted by" detail="Thousands" />
          </div>
        </section>

        <section id="categories" className="mx-auto max-w-[1540px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 lg:gap-4">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <article
                  className="min-w-0 rounded-2xl border border-border bg-background p-3 shadow-sm sm:p-4"
                  id={category.id}
                  key={category.id}
                >
                  <div className="mb-3 flex items-center justify-between gap-3 border-b border-border pb-2">
                    <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold tracking-tight text-brand-navy sm:text-lg">
                      <Icon aria-hidden="true" className="size-6 shrink-0 text-brand-blue" />
                      <span className="truncate">{category.title}</span>
                    </h2>
                    <a
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-blue transition-colors hover:text-brand-navy sm:text-sm"
                      href={`/shop?category=${encodeURIComponent(category.title)}`}
                    >
                      View All <ArrowRight aria-hidden="true" className="size-4" />
                    </a>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {products.filter((item) => item.category === category.title).slice(0, 4).length > 0
                      ? products
                          .filter((item) => item.category === category.title)
                          .slice(0, 4)
                          .map((item) => (
                            <a className="block min-w-0" href={`/product/${item.id}`} key={item.id}>
                              <ProductImage
                                alt={item.name}
                                className="rounded-xl transition-transform duration-300 hover:scale-[1.03]"
                                mode={item.imageMode}
                                position={item.position}
                                src={item.image}
                              />
                            </a>
                          ))
                      : category.products.map((product) => (
                          <ProductCrop
                            alt={product.label}
                            className="rounded-xl transition-transform duration-300 hover:scale-[1.03]"
                            key={product.label}
                            position={product.position}
                            src={category.image}
                          />
                        ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <StoreSections onAdd={cart.add} products={products} promotions={promotions} />
      </main>

      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}


function Benefit({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  return (
    <div className="flex items-center gap-3 px-2 sm:px-3 lg:border-r lg:border-border lg:px-4 lg:last:border-r-0">
      <Icon aria-hidden="true" className="size-8 shrink-0 text-brand-blue sm:size-9" />
      <span className="min-w-0">
        <span className="block truncate text-xs font-bold text-brand-navy sm:text-sm">{title}</span>
        <span className="block truncate text-[10px] text-muted-foreground sm:text-xs">{detail}</span>
      </span>
    </div>
  );
}

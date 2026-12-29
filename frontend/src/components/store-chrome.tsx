import type { ReactNode } from "react";
import { LogIn, Search, ShoppingCart } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { SiteFooter } from "@/components/store-sections";
import { WhatsAppButton } from "@/components/whatsapp";
import { useCart } from "@/lib/cart";
import { STORE_CATEGORIES } from "@/types/store";

export function StoreChrome({
  signedIn,
  query = "",
  category = "",
  children,
}: {
  signedIn: boolean;
  query?: string;
  category?: string;
  children: ReactNode;
}) {
  const cart = useCart();
  const accountHref = signedIn ? "/admin" : "/admin/login";
  const accountLabel = signedIn ? "Dashboard" : "Login";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="bg-brand-navy text-primary-foreground">
          <div className="mx-auto flex max-w-[1540px] items-center justify-between px-4 py-2 text-xs font-medium sm:px-6 lg:px-8">
            <span>Free Shipping Across Pakistan</span>
            <a className="transition-colors hover:text-brand-gold" href="/#contact">
              Contact
            </a>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1540px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a aria-label="Ezzibox home" className="flex shrink-0 items-center gap-3" href="/">
            <BrandMark />
            <span className="text-2xl font-black tracking-tight text-brand-navy">Ezzibox</span>
          </a>
          <form action="/shop" className="flex h-12 min-w-0 flex-1 items-center rounded-full border border-border bg-background pl-5 shadow-sm" method="get">
            {category ? <input name="category" type="hidden" value={category} /> : null}
            <input
              aria-label="Search for products"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
              defaultValue={query}
              key={query}
              name="q"
              placeholder="Search for products..."
              type="search"
            />
            <button
              aria-label="Search"
              className="mr-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-navy text-primary-foreground"
              type="submit"
            >
              <Search aria-hidden="true" className="size-5" />
            </button>
          </form>
          <a
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-gold px-4 text-sm font-bold text-brand-navy"
            href={accountHref}
          >
            <LogIn aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{accountLabel}</span>
          </a>
          <a aria-label={`Cart, ${cart.count} items`} className="relative inline-flex items-center gap-2 text-sm font-semibold text-brand-navy" href="/cart">
            <ShoppingCart aria-hidden="true" className="size-6" />
            <span className="hidden sm:inline">Cart</span>
            <span className="absolute -right-2 -top-2 inline-flex size-5 items-center justify-center rounded-full bg-brand-blue text-[10px] font-bold text-primary-foreground">
              {cart.count}
            </span>
          </a>
        </div>
        <nav aria-label="Shop categories" className="border-t border-border bg-surface-soft">
          <div className="mx-auto flex max-w-[1540px] gap-2 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            <a
              className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-bold ${category.length === 0 ? "bg-brand-navy text-primary-foreground" : "text-brand-navy"}`}
              href="/shop"
            >
              All products
            </a>
            {STORE_CATEGORIES.map((name) => (
              <a
                className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-semibold ${category === name ? "bg-brand-blue text-primary-foreground" : "text-foreground hover:text-brand-blue"}`}
                href={`/shop?category=${encodeURIComponent(name)}`}
                key={name}
              >
                {name}
              </a>
            ))}
          </div>
        </nav>
      </header>
      <main>{children}</main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}

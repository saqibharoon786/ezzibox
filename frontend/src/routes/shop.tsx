import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { ProductCard } from "@/components/product-card";
import { StoreChrome } from "@/components/store-chrome";
import { useCart } from "@/lib/cart";
import { presentProduct } from "@/lib/pricing";
import { browseCatalog, getAdminSession } from "@/lib/api";
import { isStoreCategory, STORE_CATEGORIES } from "@/types/store";

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>) => {
    const category = typeof search["category"] === "string" ? search["category"] : "";
    const query = typeof search["q"] === "string" ? search["q"] : "";
    return {
      q: query.slice(0, 80),
      category: isStoreCategory(category) ? category : "",
    };
  },
  search: {
    middlewares: [stripSearchParams({ q: "", category: "" })],
  },
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category }),
  loader: async ({ deps }) => {
    const [catalog, session] = await Promise.all([
      browseCatalog({ data: deps }),
      getAdminSession(),
    ]);
    return {
      products: catalog.products.map((product) => presentProduct(product, catalog.promotions)),
      signedIn: session.authenticated,
      q: deps.q,
      category: deps.category,
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.category ? `${loaderData.category} | Ezzibox` : "Shop | Ezzibox" },
      { name: "description", content: "Browse home décor, watches and everyday essentials at Ezzibox." },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { products, signedIn, q, category } = Route.useLoaderData();
  const cart = useCart();
  const title = category || (q ? `Results for “${q}”` : "All products");

  return (
    <StoreChrome category={category} query={q} signedIn={signedIn}>
      <div className="mx-auto max-w-[1540px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Shop</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-3xl font-black tracking-tight text-brand-navy">{title}</h1>
          <p className="text-sm font-semibold text-muted-foreground">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${category.length === 0 ? "bg-brand-navy text-primary-foreground" : "bg-surface-soft text-brand-navy"}`}
            href={q ? `/shop?q=${encodeURIComponent(q)}` : "/shop"}
          >
            All
          </a>
          {STORE_CATEGORIES.map((name) => (
            <a
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${category === name ? "bg-brand-blue text-primary-foreground" : "bg-surface-soft text-foreground"}`}
              href={`/shop?category=${encodeURIComponent(name)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              key={name}
            >
              {name}
            </a>
          ))}
        </div>

        {products.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-border bg-surface-soft p-8 text-center">
            <p className="text-lg font-black text-brand-navy">No products match this search.</p>
            <p className="mt-2 text-sm text-muted-foreground">Try another word, or browse the full shop.</p>
            <a className="mt-4 inline-flex h-11 items-center rounded-full bg-brand-navy px-5 text-sm font-bold text-primary-foreground" href="/shop">
              View all products
            </a>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} onAdd={cart.add} product={product} />
            ))}
          </div>
        )}
      </div>
    </StoreChrome>
  );
}

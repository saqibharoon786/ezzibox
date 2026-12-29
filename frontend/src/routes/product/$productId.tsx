import { useEffect, useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart } from "lucide-react";

import { ProductImage } from "@/components/product-crop";
import { ProductCard, Stars } from "@/components/product-card";
import { StoreChrome } from "@/components/store-chrome";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/money";
import { presentProduct } from "@/lib/pricing";
import { getAdminSession, getProduct } from "@/lib/api";
import type { StoreProduct } from "@/types/store";

export const Route = createFileRoute("/product/$productId")({
  loader: async ({ params }) => {
    const [view, session] = await Promise.all([
      getProduct({ data: { id: params.productId } }),
      getAdminSession(),
    ]);
    if (!view.found) throw notFound();
    return {
      product: presentProduct(view.product, view.promotions),
      related: view.related.map((product) => presentProduct(product, view.promotions)),
      signedIn: session.authenticated,
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.product.name} | Ezzibox` : "Product | Ezzibox" },
      {
        name: "description",
        content: loaderData?.product.description ?? "Shop this piece at Ezzibox.",
      },
    ],
  }),
  component: ProductPage,
  notFoundComponent: MissingProduct,
});

function galleryOf(product: StoreProduct) {
  return product.images.length > 0 ? product.images : [product.image];
}

function ProductPage() {
  const { product, related, signedIn } = Route.useLoaderData();
  const cart = useCart();
  const gallery = galleryOf(product);
  const [shot, setShot] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const activeShot = shot < gallery.length ? shot : 0;
  const photo = gallery[activeShot] ?? product.image;
  const mode = photo.startsWith("/uploads/") ? "photo" : product.imageMode;
  const maxQty = Math.max(1, Math.min(product.stock, 20));

  useEffect(() => {
    setShot(0);
    setQty(1);
    setAdded(false);
  }, [product.id]);

  function addToCart() {
    if (product.stock < 1) return;
    cart.add(product, qty);
    setAdded(true);
  }

  return (
    <StoreChrome category={product.category} signedIn={signedIn}>
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <p className="text-sm text-muted-foreground">
          <a className="font-semibold text-brand-blue" href="/">
            Home
          </a>
          <span aria-hidden="true"> / </span>
          <a className="font-semibold text-brand-blue" href={`/shop?category=${encodeURIComponent(product.category)}`}>
            {product.category}
          </a>
          <span aria-hidden="true"> / </span>
          <span>{product.name}</span>
        </p>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div>
            <ProductImage
              alt={product.name}
              className="rounded-3xl border border-border"
              fit={mode === "photo" ? "contain" : "cover"}
              mode={mode}
              position={mode === "crop" ? product.position : null}
              src={photo}
            />
            {gallery.length > 1 ? (
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {gallery.map((src, index) => (
                  <button
                    aria-label={`${product.name} photo ${index + 1}`}
                    aria-pressed={index === activeShot}
                    className={`overflow-hidden rounded-xl border-2 ${index === activeShot ? "border-brand-blue" : "border-transparent"}`}
                    key={`${product.id}-${src}-${index}`}
                    onClick={() => setShot(index)}
                    type="button"
                  >
                    <ProductImage alt="" mode={src.startsWith("/uploads/") ? "photo" : product.imageMode} position={null} src={src} />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">{product.category}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-brand-navy sm:text-4xl">{product.name}</h1>
            <div className="mt-3 flex items-center gap-2">
              <Stars rating={product.rating} />
              <span className="text-sm text-muted-foreground">{product.reviews} reviews</span>
              {product.badge ? (
                <span className="rounded-full bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
                  {product.badge}
                </span>
              ) : null}
            </div>
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-black text-brand-navy">{formatPrice(product.price)}</span>
              {product.compareAt > product.price ? (
                <span className="text-lg text-muted-foreground line-through">{formatPrice(product.compareAt)}</span>
              ) : null}
            </div>
            <p className="mt-2 text-sm font-semibold text-brand-blue">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </p>
            <p className="mt-5 max-w-xl whitespace-pre-wrap text-sm leading-6 text-foreground">{product.description}</p>
            <p className="mt-3 text-sm text-muted-foreground">Free shipping across Pakistan. Easy returns within 7 days.</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-full border border-border">
                <button
                  aria-label="Decrease quantity"
                  className="inline-flex size-12 items-center justify-center text-brand-navy disabled:opacity-40"
                  disabled={qty <= 1 || product.stock < 1}
                  onClick={() => setQty((current) => Math.max(1, current - 1))}
                  type="button"
                >
                  <Minus aria-hidden="true" className="size-4" />
                </button>
                <span className="w-8 text-center text-sm font-black text-brand-navy">{qty}</span>
                <button
                  aria-label="Increase quantity"
                  className="inline-flex size-12 items-center justify-center text-brand-navy disabled:opacity-40"
                  disabled={qty >= maxQty || product.stock < 1}
                  onClick={() => setQty((current) => Math.min(maxQty, current + 1))}
                  type="button"
                >
                  <Plus aria-hidden="true" className="size-4" />
                </button>
              </div>
              <button
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand-blue px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-brand-navy disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                disabled={product.stock < 1}
                onClick={addToCart}
                type="button"
              >
                <ShoppingCart aria-hidden="true" className="size-4" />
                {product.stock < 1 ? "Out of stock" : added ? "Added to cart" : "Add to Cart"}
              </button>
            </div>
            {added ? (
              <a className="mt-3 inline-flex text-sm font-bold text-brand-blue" href="/cart">
                View cart
              </a>
            ) : null}
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-14">
            <h2 className="text-2xl font-black tracking-tight text-brand-navy">More in {product.category}</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {related.map((item) => (
                <ProductCard key={item.id} onAdd={cart.add} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </StoreChrome>
  );
}

function MissingProduct() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-black text-brand-navy">This product is not on the store</h1>
        <p className="mt-2 text-sm text-muted-foreground">It may be hidden or removed. Browse what is live instead.</p>
        <a
          className="mt-6 inline-flex h-11 items-center rounded-full bg-brand-navy px-6 text-sm font-bold text-primary-foreground"
          href="/shop"
        >
          Back to the shop
        </a>
      </div>
    </div>
  );
}

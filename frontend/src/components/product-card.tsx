import { useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";

import { ProductImage } from "@/components/product-crop";
import { formatPrice } from "@/lib/money";
import type { StoreProduct } from "@/types/store";

function discountPercent(price: number, compareAt: number) {
  if (compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5 stars`} className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          aria-hidden="true"
          className={`size-3.5 ${index < rating ? "fill-brand-gold text-brand-gold" : "text-border"}`}
          key={index}
        />
      ))}
    </span>
  );
}

export function ProductCard({ product, onAdd }: { product: StoreProduct; onAdd: (product: StoreProduct) => void }) {
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  const [shot, setShot] = useState(0);
  const gallery = product.images.length > 0 ? product.images : [product.image];
  const activeShot = shot < gallery.length ? shot : 0;
  const photo = gallery[activeShot] ?? product.image;
  const mode = photo.startsWith("/uploads/") ? "photo" : product.imageMode;
  const discount = discountPercent(product.price, product.compareAt);
  const href = `/product/${product.id}`;

  function handleAdd() {
    if (product.stock < 1) return;
    onAdd(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:shadow-md">
      <div className="relative">
        <a className="block" href={href}>
          <ProductImage
            alt={product.name}
            className="rounded-none transition-transform duration-300 group-hover:scale-[1.03]"
            mode={mode}
            position={mode === "crop" ? product.position : null}
            src={photo}
          />
        </a>
        {gallery.length > 1 ? (
          <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-full bg-brand-navy/70 px-2 py-1">
            {gallery.map((src, index) => (
              <button
                aria-label={`${product.name} photo ${index + 1}`}
                className={`size-2 rounded-full ${index === activeShot ? "bg-brand-gold" : "bg-primary-foreground/70"}`}
                key={`${product.id}-${src}-${index}`}
                onClick={() => setShot(index)}
                type="button"
              />
            ))}
          </div>
        ) : null}
        {discount > 0 ? (
          <span className="absolute left-2 top-2 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground">
            -{discount}%
          </span>
        ) : null}
        {product.badge ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-brand-navy/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
            {product.badge}
          </span>
        ) : null}
        <button
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
          aria-pressed={saved}
          className="absolute right-2 top-2 z-10 inline-flex size-8 items-center justify-center rounded-full bg-background/95 text-brand-navy shadow-sm transition-colors hover:text-destructive"
          onClick={() => setSaved((value) => !value)}
          type="button"
        >
          <Heart aria-hidden="true" className={`size-4 ${saved ? "fill-destructive text-destructive" : ""}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-blue">{product.category}</p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-brand-navy">
          <a className="hover:text-brand-blue" href={href}>
            {product.name}
          </a>
        </h3>
        <div className="mt-2 flex items-center gap-1.5">
          <Stars rating={product.rating} />
          <span className="text-[11px] text-muted-foreground">({product.reviews})</span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-black text-brand-navy">{formatPrice(product.price)}</span>
          {product.compareAt > product.price ? (
            <span className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAt)}</span>
          ) : null}
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </p>
        <button
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-blue text-sm font-bold text-primary-foreground transition-colors hover:bg-brand-navy focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
          disabled={product.stock < 1}
          onClick={handleAdd}
          type="button"
        >
          <ShoppingCart aria-hidden="true" className="size-4" />
          {product.stock < 1 ? "Out of stock" : added ? "Added" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}

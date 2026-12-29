import { useState } from "react";

import { formatPrice } from "@/lib/money";
import { changePromotionActive, removePromotion, savePromotion } from "@/lib/api";
import { PROMOTION_KINDS, type PromotionKind, type StoreProduct, type StorePromotion } from "@/types/store";

const kindCopy: Record<PromotionKind, string> = {
  deal: "Shows in Today's deals and cuts the price.",
  offer: "Updates the homepage offer. Discount applies to the products you pick.",
  sale: "Marks the products as on sale and cuts the price.",
};

export function AdminOffers({
  products,
  promotions,
  onRefresh,
}: {
  products: StoreProduct[];
  promotions: StorePromotion[];
  onRefresh: () => void;
}) {
  const [kind, setKind] = useState<PromotionKind>("deal");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [discount, setDiscount] = useState("15");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function toggleProduct(id: string) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 12) return current;
      return [...current, id];
    });
  }

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    try {
      const result = await savePromotion({
        data: {
          kind,
          title,
          detail,
          discountPercent: Number(discount),
          productIds: selected,
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setTitle("");
      setDetail("");
      setSelected([]);
      setMessage("It is live on the store. Checkout will charge the discounted price.");
      onRefresh();
    } catch {
      setError("Could not save this promotion.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <form className="rounded-3xl border border-border bg-background p-5 shadow-sm" onSubmit={(event) => void onSave(event)}>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Promotions</p>
        <h2 className="text-xl font-black text-brand-navy">New deal, offer, or sale</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {PROMOTION_KINDS.map((item) => (
            <button
              className={`h-10 rounded-full text-sm font-bold capitalize ${kind === item ? "bg-brand-navy text-primary-foreground" : "border border-border text-brand-navy"}`}
              key={item}
              onClick={() => setKind(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{kindCopy[kind]}</p>
        <label className="mt-4 block text-sm font-semibold text-brand-navy">
          Name
          <input
            className="mt-1 h-11 w-full rounded-full border border-border px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => setTitle(event.target.value)}
            value={title}
          />
        </label>
        <label className="mt-3 block text-sm font-semibold text-brand-navy">
          Short line
          <input
            className="mt-1 h-11 w-full rounded-full border border-border px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => setDetail(event.target.value)}
            value={detail}
          />
        </label>
        <label className="mt-3 block text-sm font-semibold text-brand-navy">
          Discount %
          <input
            className="mt-1 h-11 w-full rounded-full border border-border px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            inputMode="numeric"
            onChange={(event) => setDiscount(event.target.value)}
            value={discount}
          />
        </label>
        <p className="mt-4 text-sm font-semibold text-brand-navy">Products ({selected.length}/12)</p>
        <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto rounded-2xl border border-border p-2">
          {products.map((product) => (
            <li key={product.id}>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-surface-soft">
                <input checked={selected.includes(product.id)} onChange={() => toggleProduct(product.id)} type="checkbox" />
                <span className="min-w-0 flex-1 truncate font-semibold text-brand-navy">{product.name}</span>
                <span className="text-xs text-muted-foreground">{formatPrice(product.price)}</span>
              </label>
            </li>
          ))}
        </ul>
        {error ? <p className="mt-3 text-sm font-semibold text-destructive">{error}</p> : null}
        {message ? <p className="mt-3 text-sm font-semibold text-brand-blue">{message}</p> : null}
        <button className="mt-4 h-11 w-full rounded-full bg-brand-navy text-sm font-bold text-primary-foreground disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Saving..." : `Publish ${kind}`}
        </button>
      </form>

      <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
        <h2 className="font-black text-brand-navy">Live and paused</h2>
        {promotions.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing is scheduled yet.</p> : null}
        <ul className="mt-3 divide-y divide-border">
          {promotions.map((promotion) => (
            <li className="flex flex-wrap items-center gap-3 py-3" key={promotion.id}>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-brand-navy">
                  <span className="mr-2 rounded-full bg-surface-soft px-2 py-0.5 text-[10px] uppercase tracking-wide">{promotion.kind}</span>
                  {promotion.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {promotion.discountPercent}% off · {promotion.productIds.length} products
                  {promotion.active ? "" : " · paused"}
                  {promotion.detail ? ` · ${promotion.detail}` : ""}
                </p>
              </div>
              <button
                className="text-xs font-bold text-brand-blue"
                onClick={() => {
                  void changePromotionActive({ data: { id: promotion.id, active: !promotion.active } }).then(() => onRefresh());
                }}
                type="button"
              >
                {promotion.active ? "Pause" : "Resume"}
              </button>
              <button
                className="text-xs font-bold text-destructive"
                onClick={() => {
                  if (!window.confirm(`Remove ${promotion.title}?`)) return;
                  void removePromotion({ data: { id: promotion.id } }).then(() => onRefresh());
                }}
                type="button"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

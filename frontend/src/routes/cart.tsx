import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { BrandMark } from "@/components/brand-mark";
import { ProductImage } from "@/components/product-crop";
import { WhatsAppButton } from "@/components/whatsapp";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/money";
import { checkout } from "@/lib/api";
import { PAYMENT_METHODS, isPaymentMethod, type PaymentMethod, type StoreOrder } from "@/types/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [{ title: "Cart | Ezzibox" }],
  }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("Cash on Delivery");
  const [transactionId, setTransactionId] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState<StoreOrder | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await checkout({
        data: {
          customerName,
          phone,
          city,
          address,
          payment,
          transactionId,
          cartId: cart.cartId,
          items: cart.lines.map((line) => ({ productId: line.productId, qty: line.qty })),
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOrder(result.order);
      cart.finishOrder();
    } catch {
      setError("Could not place the order. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <a className="flex items-center gap-3" href="/">
            <BrandMark />
            <span className="text-2xl font-black tracking-tight text-brand-navy">Ezzibox</span>
          </a>
          <a className="text-sm font-semibold text-brand-blue" href="/">
            Continue shopping
          </a>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 pb-24 pt-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-border bg-background p-5 shadow-sm">
          <h1 className="text-2xl font-black text-brand-navy">Your cart</h1>
          {order ? (
            <div className="mt-6 rounded-2xl bg-surface-soft p-5">
              <p className="text-lg font-black text-brand-navy">Order {order.id} is placed.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatPrice(order.total)} · {order.payment}
                {order.transactionId ? ` · ${order.transactionId}` : ""}. We will contact you on {order.phone}.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {order.items.map((item) => (
                  <li className="flex justify-between gap-3" key={item.productId}>
                    <span className="font-semibold text-brand-navy">
                      {item.name} × {item.qty}
                    </span>
                    <span>{formatPrice(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {cart.lines.length === 0 && !order ? (
            <p className="mt-6 text-sm text-muted-foreground">Your cart is empty. Add something from the shop.</p>
          ) : null}
          <ul className="mt-5 space-y-4">
            {cart.lines.map((line) => (
              <li className="flex gap-3" key={line.productId}>
                <ProductImage
                  alt={line.name}
                  className="w-20 rounded-xl"
                  mode={line.imageMode}
                  position={line.position}
                  src={line.image}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-brand-navy">{line.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(line.price)} · {formatPrice(line.price * line.qty)}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      className="inline-flex size-8 items-center justify-center rounded-full border border-border"
                      onClick={() => cart.setQty(line.productId, line.qty - 1)}
                      type="button"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                    <button
                      className="inline-flex size-8 items-center justify-center rounded-full border border-border"
                      onClick={() => cart.setQty(line.productId, line.qty + 1)}
                      type="button"
                    >
                      +
                    </button>
                    <button
                      className="ml-auto text-xs font-semibold text-destructive"
                      onClick={() => cart.remove(line.productId)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="h-fit rounded-3xl border border-border bg-surface-soft p-5 shadow-sm">
          <h2 className="text-xl font-black text-brand-navy">Checkout</h2>
          <p className="mt-1 text-sm text-muted-foreground">Total {formatPrice(cart.total)}</p>
          <form className="mt-4 space-y-3" onSubmit={(event) => void submit(event)}>
            <Field label="Full name" value={customerName} onChange={setCustomerName} />
            <Field label="Phone" value={phone} onChange={setPhone} />
            <Field label="City" value={city} onChange={setCity} />
            <label className="block text-sm font-semibold text-brand-navy">
              Address
              <textarea
                className="mt-1 min-h-24 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setAddress(event.target.value)}
                required
                value={address}
              />
            </label>
            <label className="block text-sm font-semibold text-brand-navy">
              Payment
              <select
                className="mt-1 h-11 w-full rounded-full border border-border bg-background px-4 text-sm"
                onChange={(event) => {
                  if (isPaymentMethod(event.target.value)) setPayment(event.target.value);
                }}
                value={payment}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-semibold text-brand-navy">
              Transaction ID
              <input
                className="mt-1 h-11 w-full rounded-full border border-border bg-background px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setTransactionId(event.target.value)}
                placeholder={payment === "Cash on Delivery" ? "Optional until you pay" : "From JazzCash, Easypaisa, or your card"}
                required={payment !== "Cash on Delivery"}
                value={transactionId}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              JazzCash, Easypaisa, and card payments need this ID. It is stored with the sale in finance.
            </p>
            {error ? <p className="text-sm font-semibold text-destructive">{error}</p> : null}
            <button
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-blue text-sm font-bold text-primary-foreground disabled:opacity-60"
              disabled={pending || cart.lines.length === 0 || cart.cartId.length === 0}
              type="submit"
            >
              {pending ? "Placing order..." : `Place order · ${formatPrice(cart.total)}`}
            </button>
          </form>
        </section>
      </main>
      <WhatsAppButton />
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-semibold text-brand-navy">
      {label}
      <input
        className="mt-1 h-11 w-full rounded-full border border-border bg-background px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        onChange={(event) => onChange(event.target.value)}
        required
        value={value}
      />
    </label>
  );
}

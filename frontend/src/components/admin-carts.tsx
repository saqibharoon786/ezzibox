import { formatPrice } from "@/lib/money";
import type { StoreCart, StoreOrder } from "@/types/store";

function money(cart: StoreCart) {
  return cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function when(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });
}

export function AdminCarts({ carts, orders }: { carts: StoreCart[]; orders: StoreOrder[] }) {
  const open = carts.filter((cart) => cart.status === "open" && cart.items.length > 0);

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-border bg-background p-5 shadow-sm">
        <h2 className="font-black text-brand-navy">In carts now</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {open.length === 0 ? "Nothing is in a cart right now." : `${open.length} open cart${open.length === 1 ? "" : "s"}. This list refreshes every few seconds.`}
        </p>
        <ul className="mt-4 space-y-3">
          {open.map((cart) => (
            <li className="rounded-2xl border border-border p-4" key={cart.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-brand-navy">Cart {cart.id.slice(0, 8)}</p>
                <p className="text-sm font-black">{formatPrice(money(cart))}</p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Updated {when(cart.updatedAt)}</p>
              <ul className="mt-3 space-y-2">
                {cart.items.map((item) => (
                  <li className="flex items-center justify-between gap-3 text-sm" key={item.productId}>
                    <span>
                      <span className="font-semibold text-brand-navy">{item.name}</span>
                      <span className="text-muted-foreground"> × {item.qty}</span>
                    </span>
                    <span>{formatPrice(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-border bg-background p-5 shadow-sm">
        <h2 className="font-black text-brand-navy">Orders received</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {orders.length === 0 ? "No order has been placed yet." : `${orders.length} order${orders.length === 1 ? "" : "s"} from checkout.`}
        </p>
        <ul className="mt-4 space-y-3">
          {orders.map((order) => (
            <li className="rounded-2xl border border-border p-4" key={order.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-black text-brand-navy">{order.id}</p>
                <p className="text-sm font-black">{formatPrice(order.total)}</p>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {order.customerName} · {order.city} · {order.phone}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                {order.status} · {order.payment}
                {order.transactionId ? ` · ${order.transactionId}` : ""}
              </p>
              <ul className="mt-3 space-y-2">
                {order.items.map((item) => (
                  <li className="flex items-center justify-between gap-3 text-sm" key={`${order.id}-${item.productId}`}>
                    <span>
                      <span className="font-semibold text-brand-navy">{item.name}</span>
                      <span className="text-muted-foreground"> × {item.qty}</span>
                    </span>
                    <span>{formatPrice(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">{order.address}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

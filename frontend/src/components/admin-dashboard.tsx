import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  ShoppingBag,
  ShoppingCart,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import { AdminCarts } from "@/components/admin-carts";
import { AdminOffers } from "@/components/admin-offers";
import { AdminProducts } from "@/components/admin-products";
import { BrandMark } from "@/components/brand-mark";
import { formatPrice } from "@/lib/money";
import { changeOrderStatus, logoutAdmin, saveOrderTransaction } from "@/lib/api";
import {
  isOrderStatus,
  ORDER_STATUSES,
  type FinanceSummary,
  type StoreCart,
  type StoreOrder,
  type StoreProduct,
  type StorePromotion,
} from "@/types/store";

type DashboardData = {
  products: StoreProduct[];
  orders: StoreOrder[];
  promotions: StorePromotion[];
  carts: StoreCart[];
  finance: FinanceSummary;
};

type AdminTab = "overview" | "products" | "offers" | "carts" | "orders" | "finance";

const navigation: Array<{ id: AdminTab; label: string; icon: LucideIcon }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "offers", label: "Offers", icon: Percent },
  { id: "carts", label: "Carts", icon: ShoppingCart },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "finance", label: "Finance", icon: Wallet },
];

const titles: Record<AdminTab, { title: string; detail: string }> = {
  overview: { title: "Overview", detail: "Sales, orders, and what needs attention." },
  products: { title: "Products", detail: "Upload products with up to 8 photos." },
  offers: { title: "Deals, offers and sales", detail: "Publish a discount. The store and checkout use it immediately." },
  carts: { title: "Carts and orders", detail: "What shoppers add to the cart, and every order that comes in." },
  orders: { title: "Orders", detail: "Every checkout, with the payment transaction ID." },
  finance: { title: "Finance", detail: "Sales, and the transaction ID for each payment." },
};

function badgeCount(id: AdminTab, data: DashboardData) {
  if (id === "products") return data.products.length;
  if (id === "orders") return data.orders.filter((order) => order.status === "pending").length;
  if (id === "offers") return data.promotions.filter((promotion) => promotion.active).length;
  if (id === "carts") return data.carts.filter((cart) => cart.status === "open" && cart.items.length > 0).length;
  return 0;
}

export function AdminDashboard({ data }: { data: DashboardData }) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const heading = titles[tab];

  useEffect(() => {
    if (tab !== "carts") return;
    const timer = window.setInterval(() => {
      void router.invalidate();
    }, 8000);
    return () => window.clearInterval(timer);
  }, [tab, router]);

  function openTab(next: AdminTab) {
    setTab(next);
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-surface-soft text-foreground lg:grid lg:grid-cols-[272px_1fr]">
      {menuOpen ? (
        <button aria-label="Close menu" className="fixed inset-0 z-30 bg-brand-navy/50 lg:hidden" onClick={() => setMenuOpen(false)} type="button" />
      ) : null}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-brand-navy text-primary-foreground transition-transform lg:static lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 border-b border-primary-foreground/10 px-5 py-5">
          <BrandMark />
          <div className="min-w-0">
            <p className="text-lg font-black leading-none">Ezzibox</p>
            <p className="mt-1 text-xs font-semibold text-brand-gold">Superadmin</p>
          </div>
          <button aria-label="Close menu" className="ml-auto lg:hidden" onClick={() => setMenuOpen(false)} type="button">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <nav aria-label="Superadmin" className="flex flex-1 flex-col gap-1 p-3">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            const count = badgeCount(item.id, data);
            return (
              <button
                className={`flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-bold ${active ? "bg-primary-foreground text-brand-navy" : "text-primary-foreground/80 hover:bg-primary-foreground/10"}`}
                key={item.id}
                onClick={() => openTab(item.id)}
                type="button"
              >
                <Icon aria-hidden="true" className="size-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {count > 0 ? (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] ${active ? "bg-brand-navy text-primary-foreground" : "bg-primary-foreground/15"}`}>
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-primary-foreground/10 p-3">
          <a className="flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-bold text-primary-foreground/80 hover:bg-primary-foreground/10" href="/">
            <ExternalLink aria-hidden="true" className="size-5" />
            View store
          </a>
          <button
            className="flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm font-bold text-brand-gold hover:bg-primary-foreground/10"
            onClick={() => {
              void logoutAdmin().then(() => {
                window.location.href = "/admin/login";
              });
            }}
            type="button"
          >
            <LogOut aria-hidden="true" className="size-5" />
            Log out
          </button>
          <p className="px-3 pt-2 text-[11px] text-primary-foreground/50">Signed in as superadmin</p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-4 backdrop-blur sm:px-6">
          <button aria-label="Open menu" className="inline-flex size-10 items-center justify-center rounded-full border border-border lg:hidden" onClick={() => setMenuOpen(true)} type="button">
            <Menu aria-hidden="true" className="size-5 text-brand-navy" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-black text-brand-navy">{heading.title}</h1>
            <p className="truncate text-sm text-muted-foreground">{heading.detail}</p>
          </div>
          <a className="hidden h-10 items-center rounded-full bg-brand-navy px-4 text-sm font-bold text-primary-foreground sm:inline-flex" href="/">
            View store
          </a>
        </header>
        <div className="px-4 py-5 sm:px-6">
          {tab === "overview" ? <Overview data={data} onOpen={openTab} /> : null}
          {tab === "products" ? <AdminProducts onRefresh={() => void router.invalidate()} products={data.products} /> : null}
          {tab === "offers" ? (
            <AdminOffers onRefresh={() => void router.invalidate()} products={data.products} promotions={data.promotions} />
          ) : null}
          {tab === "carts" ? <AdminCarts carts={data.carts} orders={data.orders} /> : null}
          {tab === "orders" ? <Orders onRefresh={() => void router.invalidate()} orders={data.orders} /> : null}
          {tab === "finance" ? <Finance finance={data.finance} orders={data.orders} /> : null}
        </div>
      </div>
    </div>
  );
}

function Overview({ data, onOpen }: { data: DashboardData; onOpen: (tab: AdminTab) => void }) {
  const lowStock = data.products.filter((product) => product.stock <= 5);
  return (
    <section>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales" value={formatPrice(data.finance.sales)} detail="Includes pending orders" />
        <Stat label="Collected" value={formatPrice(data.finance.collected)} detail="Paid and shipped" />
        <Stat label="Awaiting" value={formatPrice(data.finance.awaiting)} detail="Waiting on payment" />
        <Stat label="Orders" value={String(data.finance.orders)} detail={`${data.products.length} products in catalog`} />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-black text-brand-navy">Latest orders</h2>
            <button className="text-sm font-bold text-brand-blue" onClick={() => onOpen("orders")} type="button">
              View all
            </button>
          </div>
          {data.orders.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Orders appear here after a customer checks out.</p> : null}
          <ul className="mt-2 divide-y divide-border">
            {data.orders.slice(0, 6).map((order) => (
              <li className="flex items-center justify-between gap-3 py-3 text-sm" key={order.id}>
                <span>
                  <span className="font-bold text-brand-navy">{order.id}</span>
                  <span className="mt-1 block text-muted-foreground">{order.customerName} · {order.city}</span>
                </span>
                <span className="text-right">
                  <span className="block font-black">{formatPrice(order.total)}</span>
                  <span className="text-xs uppercase text-muted-foreground">{order.status}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-black text-brand-navy">Low stock</h2>
            <button className="text-sm font-bold text-brand-blue" onClick={() => onOpen("products")} type="button">
              Products
            </button>
          </div>
          {lowStock.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Every product has more than 5 in stock.</p> : null}
          <ul className="mt-2 divide-y divide-border">
            {lowStock.slice(0, 6).map((product) => (
              <li className="flex items-center justify-between gap-3 py-3 text-sm" key={product.id}>
                <span className="truncate font-bold text-brand-navy">{product.name}</span>
                <span className="shrink-0 font-black">{product.stock} left</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Orders({ orders, onRefresh }: { orders: StoreOrder[]; onRefresh: () => void }) {
  return (
    <section className="space-y-3">
      {orders.length === 0 ? <p className="text-sm text-muted-foreground">Orders will appear here after a customer checks out.</p> : null}
      {orders.map((order) => (
        <article className="rounded-3xl border border-border bg-background p-5 shadow-sm" key={order.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-black text-brand-navy">{order.id}</h2>
              <p className="text-sm text-muted-foreground">
                {order.customerName} · {order.phone} · {order.city}
              </p>
              <p className="text-sm text-muted-foreground">{order.address}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleString()} · {order.payment}
              </p>
              <TransactionField onRefresh={onRefresh} order={order} />
            </div>
            <div className="text-right">
              <p className="text-lg font-black">{formatPrice(order.total)}</p>
              <select
                className="mt-2 h-10 rounded-full border border-border px-3 text-sm"
                onChange={(event) => {
                  if (!isOrderStatus(event.target.value)) return;
                  void changeOrderStatus({ data: { id: order.id, status: event.target.value } }).then(onRefresh);
                }}
                value={order.status}
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <ul className="mt-3 text-sm">
            {order.items.map((item) => (
              <li key={`${order.id}-${item.productId}`}>
                {item.qty} × {item.name} · {formatPrice(item.price * item.qty)}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}

function Finance({ finance, orders }: { finance: FinanceSummary; orders: StoreOrder[] }) {
  const peak = Math.max(...finance.byCategory.map((row) => row.total), 1);
  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total sales" value={formatPrice(finance.sales)} detail="Cancelled orders excluded" />
        <Stat label="Today" value={formatPrice(finance.today)} detail="Sales placed today" />
        <Stat label="Units sold" value={String(finance.units)} detail="Across open orders" />
        <Stat label="Average order" value={formatPrice(finance.average)} detail="Mean sale value" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
          <h2 className="font-black text-brand-navy">By category</h2>
          {finance.byCategory.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No sales yet.</p> : null}
          <ul className="mt-4 space-y-4">
            {finance.byCategory.map((row) => (
              <li key={row.category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-brand-navy">{row.category}</span>
                  <span className="font-black">{formatPrice(row.total)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-soft">
                  <div className="h-full rounded-full bg-brand-blue" style={{ width: `${Math.round((row.total / peak) * 100)}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{row.units} sold</p>
              </li>
            ))}
          </ul>
        </div>
        <Breakdown title="By payment" rows={finance.byPayment.map((row) => ({ label: row.payment, detail: `${row.orders} orders`, amount: row.total }))} />
      </div>
      <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
        <h2 className="font-black text-brand-navy">Every sale</h2>
        <ul className="mt-3 divide-y divide-border">
          {orders
            .filter((order) => order.status !== "cancelled")
            .map((order) => (
              <li className="flex justify-between gap-3 py-3 text-sm" key={order.id}>
                <span>
                  <span className="font-bold text-brand-navy">{order.id}</span> · {order.customerName}
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {order.transactionId ? order.transactionId : "No transaction ID yet"}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-black">{formatPrice(order.total)}</span>
                  <span className="text-xs text-muted-foreground">{order.payment}</span>
                </span>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

function Breakdown({ title, rows }: { title: string; rows: Array<{ label: string; detail: string; amount: number }> }) {
  return (
    <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
      <h2 className="font-black text-brand-navy">{title}</h2>
      {rows.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No sales yet.</p> : null}
      <ul className="mt-3 space-y-3">
        {rows.map((row) => (
          <li className="flex items-center justify-between text-sm" key={row.label}>
            <span>
              <span className="font-bold text-brand-navy">{row.label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{row.detail}</span>
            </span>
            <span className="font-black">{formatPrice(row.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TransactionField({ order, onRefresh }: { order: StoreOrder; onRefresh: () => void }) {
  const [value, setValue] = useState(order.transactionId);
  const [error, setError] = useState("");

  return (
    <form
      className="mt-3 flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        void saveOrderTransaction({ data: { id: order.id, transactionId: value } }).then((result) => {
          if (!result.ok) {
            setError(result.error);
            return;
          }
          onRefresh();
        });
      }}
    >
      <label className="text-xs font-semibold text-brand-navy">
        Transaction ID
        <input
          className="ml-2 h-9 rounded-full border border-border px-3 font-mono text-xs"
          onChange={(event) => setValue(event.target.value)}
          placeholder="JazzCash / Easypaisa / card"
          value={value}
        />
      </label>
      <button className="h-9 rounded-full bg-brand-navy px-3 text-xs font-bold text-primary-foreground" type="submit">
        Save
      </button>
      {error ? <span className="text-xs font-semibold text-destructive">{error}</span> : null}
    </form>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-black text-brand-navy">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

import { useState } from "react";
import { ArrowRight, Clock, Flame, Mail, MapPin, Phone, Quote, RotateCcw, Send } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { ProductCard, Stars } from "@/components/product-card";
import { WHATSAPP_DISPLAY, WHATSAPP_URL, WhatsAppIcon } from "@/components/whatsapp";
import { collections, footerHelp, footerShop, paymentMethods, reviews } from "@/data/catalog";
import { dealProductIds } from "@/lib/pricing";
import type { StoreProduct, StorePromotion } from "@/types/store";

function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-brand-navy sm:text-3xl">{title}</h2>
        {description ? <p className="mt-1 max-w-xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {href && action ? (
        <a
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-navy"
          href={href}
        >
          {action}
          <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      ) : null}
    </div>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  if (joined) {
    return (
      <div className="w-full rounded-2xl bg-background p-5 text-foreground">
        <p className="text-lg font-black text-brand-navy">You&apos;re on the list.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          We&apos;ll send the 10% code and new arrivals to {email}.
        </p>
      </div>
    );
  }

  return (
    <form
      className="w-full"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email.trim()) return;
        setJoined(true);
      }}
    >
      <label className="text-sm font-semibold" htmlFor="newsletter-email">
        Email address
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          className="h-12 min-w-0 flex-1 rounded-full border border-primary-foreground/20 bg-background px-5 text-sm text-foreground outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-brand-gold"
          id="newsletter-email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@email.com"
          required
          type="email"
          value={email}
        />
        <button
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-gold px-6 text-sm font-bold text-brand-navy transition-transform hover:-translate-y-0.5"
          type="submit"
        >
          Get 10% off
          <Send aria-hidden="true" className="size-4" />
        </button>
      </div>
      <p className="mt-3 text-xs text-primary-foreground/70">Unsubscribe anytime. We never share your email.</p>
    </form>
  );
}

export function StoreSections({
  products,
  promotions,
  onAdd,
}: {
  products: StoreProduct[];
  promotions: StorePromotion[];
  onAdd: (product: StoreProduct) => void;
}) {
  const listed = products.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  const marked = dealProductIds(promotions);
  const deals = (marked.size > 0 ? listed.filter((product) => marked.has(product.id)) : listed.filter((product) => product.compareAt > product.price)).slice(0, 8);

  return (
    <>
      <section id="catalog" className="mx-auto max-w-[1540px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <SectionHeading
          action="Shop all"
          description="The pieces customers keep coming back for, across home, watches and everyday comfort."
          eyebrow="Our collection"
          href="/shop"
          title="Bestsellers"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {listed.map((product) => (
            <ProductCard key={product.id} onAdd={onAdd} product={product} />
          ))}
        </div>
      </section>

      <section id="deals" className="mx-auto max-w-[1540px] px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
        <div className="overflow-hidden rounded-3xl bg-brand-navy px-4 py-6 text-primary-foreground shadow-lg shadow-brand-navy/15 sm:px-6 sm:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
                <Flame aria-hidden="true" className="size-4" />
                Limited time
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Today&apos;s deals</h2>
              <p className="mt-1 max-w-xl text-sm text-primary-foreground/75">
                Extra markdowns on décor, watches and essentials. Prices shown are already reduced.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-xs font-bold">
              <Clock aria-hidden="true" className="size-4 text-brand-gold" />
              Ends tonight
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {deals.map((product) => (
              <ProductCard key={product.id} onAdd={onAdd} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Shop by collection" className="mx-auto max-w-[1540px] px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
        <SectionHeading
          description="Three edits, one store. Jump straight into the aisle you came for."
          eyebrow="Collections"
          title="Shop the look"
        />
        <div className="grid gap-4 md:grid-cols-3">
          {collections.map((category) => (
            <a
              className="group relative flex min-h-72 overflow-hidden rounded-3xl shadow-sm"
              href={`/shop?category=${encodeURIComponent(category.title)}`}
              key={category.id}
            >
              <img
                alt=""
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                height={1024}
                src={category.image}
                width={1024}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/45 to-brand-navy/10" />
              <span className="relative mt-auto flex w-full flex-col p-5 text-primary-foreground">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
                  {category.subtitle}
                </span>
                <span className="mt-1 text-2xl font-black tracking-tight">{category.title}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold">
                  Shop collection
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section aria-label="Customer reviews" className="border-y border-border bg-surface-soft">
        <div className="mx-auto max-w-[1540px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <SectionHeading
            description="Orders from Lahore, Karachi and Islamabad, on the same pieces in the shop."
            eyebrow="Loved by customers"
            title="What people are saying"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((review) => (
              <figure
                className="flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-sm"
                key={review.name}
              >
                <Quote aria-hidden="true" className="size-7 text-brand-gold" />
                <blockquote className="mt-3 flex-1 text-sm leading-6 text-foreground">{review.quote}</blockquote>
                <figcaption className="mt-5 border-t border-border pt-4">
                  <Stars rating={review.rating} />
                  <p className="mt-2 text-sm font-bold text-brand-navy">{review.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {review.city} · {review.product}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Newsletter" className="mx-auto max-w-[1540px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid overflow-hidden rounded-3xl bg-brand-navy text-primary-foreground shadow-lg shadow-brand-navy/15 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-6 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">Members only</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">10% off your first order</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-primary-foreground/80">
              New drops, weekend deals and restocks for home décor, watches and everyday essentials. One email when it
              matters.
            </p>
            <ul className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
              <li className="rounded-full bg-primary-foreground/10 px-3 py-1.5">Free delivery</li>
              <li className="rounded-full bg-primary-foreground/10 px-3 py-1.5">Easy 7-day returns</li>
              <li className="rounded-full bg-primary-foreground/10 px-3 py-1.5">Secure checkout</li>
            </ul>
          </div>
          <div className="flex items-center bg-brand-blue/15 p-6 sm:p-10">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-brand-navy text-primary-foreground">
      <div className="mx-auto grid max-w-[1540px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4" id="about">
          <a className="inline-flex items-center gap-3" href="/">
            <BrandMark />
            <span>
              <span className="block text-2xl font-black tracking-tight">Ezzibox</span>
              <span className="text-xs font-semibold text-primary-foreground/75">Shop Smart. Live Better.</span>
            </span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-6 text-primary-foreground/75">
            A Pakistan lifestyle store for home decorations, watches and everyday comfort. Styled pieces, honest
            prices, delivered to your door.
          </p>
          <div className="mt-5 flex gap-2">
            <a
              className="inline-flex h-9 items-center rounded-full border border-primary-foreground/20 px-3 text-xs font-bold transition-colors hover:border-brand-gold hover:text-brand-gold"
              href="#contact"
            >
              Instagram
            </a>
            <a
              className="inline-flex h-9 items-center rounded-full border border-primary-foreground/20 px-3 text-xs font-bold transition-colors hover:border-brand-gold hover:text-brand-gold"
              href="#contact"
            >
              Facebook
            </a>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-brand-gold">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {footerShop.map((link) => (
              <li key={link.label}>
                <a className="text-primary-foreground/80 transition-colors hover:text-brand-gold" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-brand-gold">Customer care</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {footerHelp.map((link) => (
              <li key={link.label}>
                <a className="text-primary-foreground/80 transition-colors hover:text-brand-gold" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3" id="contact">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-brand-gold">Visit &amp; contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/80">
            <li className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-gold" />
              <span>Gulberg III, Lahore, Pakistan</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone aria-hidden="true" className="size-4 shrink-0 text-brand-gold" />
              <a className="transition-colors hover:text-brand-gold" href="tel:+9242111399426">
                +92 42 111 399 426
              </a>
            </li>
            <li className="flex items-center gap-2">
              <WhatsAppIcon className="size-4 shrink-0 text-brand-gold" />
              <a
                aria-label={`WhatsApp: ${WHATSAPP_DISPLAY}`}
                className="transition-colors hover:text-brand-gold"
                href={WHATSAPP_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-brand-gold" />
              <a className="transition-colors hover:text-brand-gold" href="mailto:hello@ezzibox.pk">
                hello@ezzibox.pk
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 shrink-0 text-brand-gold" />
              <span>Mon–Sat, 9am–9pm PKT</span>
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw aria-hidden="true" className="size-4 shrink-0 text-brand-gold" />
              <span>Easy returns within 7 days</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto flex max-w-[1540px] flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs text-primary-foreground/70">© 2026 Ezzibox. All rights reserved.</p>
            <a className="text-xs font-semibold text-primary-foreground/80 transition-colors hover:text-brand-gold" href="/admin/login">
              Superadmin
            </a>
          <div className="flex flex-wrap gap-2">
            {paymentMethods.map((method) => (
              <span
                className="rounded-md border border-primary-foreground/15 bg-primary-foreground/5 px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary-foreground/85"
                key={method}
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

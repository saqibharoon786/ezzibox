import { useRef, useState } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";

import { formatPrice } from "@/lib/money";
import { changeProductActive, removeProduct, saveProduct } from "@/lib/api";
import { isStoreCategory, STORE_CATEGORIES, type GalleryItem, type StoreCategory, type StoreProduct } from "@/types/store";

const PHOTO_LIMIT = 8;

type DraftPhoto = {
  key: string;
  kind: "existing" | "new";
  src: string;
};

const emptyForm: {
  name: string;
  category: StoreCategory;
  price: string;
  compareAt: string;
  stock: string;
  description: string;
  badge: string;
} = {
  name: "",
  category: "Home Decorations",
  price: "",
  compareAt: "",
  stock: "10",
  description: "",
  badge: "",
};

function toGallery(photos: DraftPhoto[]): GalleryItem[] {
  return photos.map((photo) => {
    if (photo.kind === "existing") return { kind: "existing", src: photo.src };
    return { kind: "new", dataUrl: photo.src };
  });
}

export function AdminProducts({ products, onRefresh }: { products: StoreProduct[]; onRefresh: () => void }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [reading, setReading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [liveHref, setLiveHref] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);

  function addFiles(list: FileList) {
    const room = PHOTO_LIMIT - photos.length;
    if (room < 1) {
      setError("You can upload up to 8 photos.");
      return;
    }
    const selected: File[] = [];
    for (const file of list) {
      if (selected.length >= room) break;
      selected.push(file);
    }
    if (list.length > room) setError("Only 8 photos can be attached. Extra files were skipped.");
    for (const file of selected) {
      const allowed = file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp";
      if (!allowed) {
        setError("Use JPG, PNG, or WebP photos.");
        continue;
      }
      if (file.size > 1_500_000) {
        setError("Each photo must be under 1.5 MB.");
        continue;
      }
      setReading((count) => count + 1);
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        if (typeof reader.result === "string") {
          const src = reader.result;
          setPhotos((current) => {
            if (current.length >= PHOTO_LIMIT) return current;
            return [...current, { key: crypto.randomUUID(), kind: "new", src }];
          });
        }
        setReading((count) => count - 1);
      });
      reader.addEventListener("error", () => {
        setReading((count) => count - 1);
        setError("Could not read one of the photos.");
      });
      reader.readAsDataURL(file);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
    setPhotos([]);
    setLiveHref("");
  }

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (photos.length < 1) {
      setError("Add at least one product photo.");
      return;
    }
    setPending(true);
    try {
      const result = await saveProduct({
        data: {
          id: editingId,
          product: {
            name: form.name,
            category: form.category,
            price: Number(form.price),
            compareAt: Number(form.compareAt || form.price),
            stock: Number(form.stock),
            description: form.description,
            badge: form.badge,
            gallery: toGallery(photos),
          },
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const wasEdit = editingId.length > 0;
      resetForm();
      setMessage(wasEdit ? "Product updated." : "Product uploaded. It is live on the store.");
      if (result.product.active) setLiveHref(`/product/${result.product.id}`);
      onRefresh();
    } catch {
      setError("Could not save the product.");
    } finally {
      setPending(false);
    }
  }

  function edit(product: StoreProduct) {
    setEditingId(product.id);
    setError("");
    setMessage("");
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      compareAt: String(product.compareAt),
      stock: String(product.stock),
      description: product.description,
      badge: product.badge ?? "",
    });
    const gallery = product.images.length > 0 ? product.images : [product.image];
    setPhotos(gallery.map((src) => ({ key: `${product.id}-${src}`, kind: "existing", src })));
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <form className="rounded-3xl border border-border bg-background p-5 shadow-sm" onSubmit={(event) => void onSave(event)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Catalog</p>
            <h2 className="text-xl font-black text-brand-navy">{editingId ? "Edit product" : "Upload product"}</h2>
          </div>
          <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-bold text-brand-navy">{photos.length}/8 photos</span>
        </div>

        <input
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          multiple
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
          ref={photoInput}
          type="file"
        />
        <button
          className={`mt-4 flex min-h-36 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center ${dragging ? "border-brand-blue bg-brand-blue/5" : "border-border bg-surface-soft"}`}
          onClick={() => photoInput.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          type="button"
        >
          <ImagePlus aria-hidden="true" className="size-7 text-brand-blue" />
          <span className="mt-2 text-sm font-bold text-brand-navy">Drop photos here, or browse</span>
          <span className="mt-1 text-xs text-muted-foreground">JPG, PNG, or WebP. Up to 8 photos, 1.5 MB each. The first photo is the cover.</span>
        </button>

        {photos.length > 0 ? (
          <ul className="mt-3 grid grid-cols-4 gap-2">
            {photos.map((photo, index) => (
              <li className="relative" key={photo.key}>
                <img alt="" className="aspect-square w-full rounded-xl object-cover" src={photo.src} />
                {index === 0 ? (
                  <span className="absolute left-1 top-1 rounded-full bg-brand-gold px-1.5 py-0.5 text-[10px] font-black text-brand-navy">Cover</span>
                ) : (
                  <button
                    aria-label="Set as cover"
                    className="absolute left-1 top-1 inline-flex size-6 items-center justify-center rounded-full bg-background/95 text-brand-navy"
                    onClick={() => {
                      setPhotos((current) => [photo, ...current.filter((item) => item.key !== photo.key)]);
                    }}
                    type="button"
                  >
                    <Star aria-hidden="true" className="size-3.5" />
                  </button>
                )}
                <button
                  aria-label="Remove photo"
                  className="absolute right-1 top-1 inline-flex size-6 items-center justify-center rounded-full bg-background/95 text-destructive"
                  onClick={() => setPhotos((current) => current.filter((item) => item.key !== photo.key))}
                  type="button"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 space-y-3">
          <TextField label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
          <label className="block text-sm font-semibold text-brand-navy">
            Category
            <select
              className="mt-1 h-11 w-full rounded-full border border-border bg-background px-4 text-sm"
              onChange={(event) => {
                if (isStoreCategory(event.target.value)) setForm({ ...form, category: event.target.value });
              }}
              value={form.category}
            >
              {STORE_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <TextField label="Price" value={form.price} onChange={(price) => setForm({ ...form, price })} />
            <TextField label="Was" value={form.compareAt} onChange={(compareAt) => setForm({ ...form, compareAt })} />
            <TextField label="Stock" value={form.stock} onChange={(stock) => setForm({ ...form, stock })} />
          </div>
          <TextField label="Badge" value={form.badge} onChange={(badge) => setForm({ ...form, badge })} />
          <label className="block text-sm font-semibold text-brand-navy">
            Description
            <textarea
              className="mt-1 min-h-24 w-full rounded-2xl border border-border px-4 py-3 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              value={form.description}
            />
          </label>
        </div>
        {error ? <p className="mt-3 text-sm font-semibold text-destructive">{error}</p> : null}
        {message ? <p className="mt-3 text-sm font-semibold text-brand-blue">{message}</p> : null}
        {liveHref ? (
          <a className="mt-2 inline-flex text-sm font-bold text-brand-navy underline" href={liveHref}>
            View on the store
          </a>
        ) : null}
        <div className="mt-4 flex gap-2">
          <button
            className="h-11 flex-1 rounded-full bg-brand-navy text-sm font-bold text-primary-foreground disabled:opacity-60"
            disabled={pending || reading > 0}
            type="submit"
          >
            {pending ? "Saving..." : reading > 0 ? "Reading photos..." : editingId ? "Update product" : "Upload product"}
          </button>
          {editingId ? (
            <button className="h-11 rounded-full border border-border px-4 text-sm font-bold text-brand-navy" onClick={resetForm} type="button">
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-black text-brand-navy">Catalog</h2>
          <span className="text-sm font-semibold text-muted-foreground">{products.length} products</span>
        </div>
        <ul className="mt-3 divide-y divide-border">
          {products.map((product) => {
            const gallery = product.images.length > 0 ? product.images : [product.image];
            return (
              <li className="flex items-center gap-3 py-3" key={product.id}>
                <span className="relative shrink-0">
                  <img alt="" className="size-14 rounded-xl object-cover" src={gallery[0] ?? product.image} />
                  {gallery.length > 1 ? (
                    <span className="absolute -bottom-1 -right-1 rounded-full bg-brand-navy px-1.5 text-[10px] font-bold text-primary-foreground">
                      {gallery.length}
                    </span>
                  ) : null}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-brand-navy">{product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {product.category} · {formatPrice(product.price)} · stock {product.stock}
                    {product.active ? "" : " · hidden"}
                  </p>
                </div>
                {product.active ? (
                  <a className="text-xs font-bold text-brand-blue" href={`/product/${product.id}`}>
                    View
                  </a>
                ) : null}
                <button className="text-xs font-bold text-brand-blue" onClick={() => edit(product)} type="button">
                  Edit
                </button>
                <button
                  className="text-xs font-bold text-brand-navy"
                  onClick={() => {
                    void changeProductActive({ data: { id: product.id, active: !product.active } }).then(() => onRefresh());
                  }}
                  type="button"
                >
                  {product.active ? "Hide" : "Show"}
                </button>
                <button
                  className="text-xs font-bold text-destructive"
                  onClick={() => {
                    if (!window.confirm(`Delete ${product.name}?`)) return;
                    void removeProduct({ data: { id: product.id } }).then(() => onRefresh());
                  }}
                  type="button"
                >
                  Delete
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-semibold text-brand-navy">
      {label}
      <input
        className="mt-1 h-11 w-full rounded-full border border-border px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
    </label>
  );
}

export type CropPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export function ProductImage({
  src,
  alt,
  mode,
  position,
  className,
  fit = "cover",
}: {
  src: string;
  alt: string;
  mode: "crop" | "photo";
  position: CropPosition | null;
  className?: string;
  fit?: "cover" | "contain";
}) {
  if (mode === "photo" || !position) {
    return (
      <div className={`relative aspect-square overflow-hidden bg-surface-soft ${className ?? ""}`}>
        <img
          alt={alt}
          className={`size-full ${fit === "contain" ? "object-contain p-4" : "object-cover"}`}
          height={1024}
          loading="lazy"
          src={src}
          width={1024}
        />
      </div>
    );
  }

  return <ProductCrop alt={alt} className={className ?? ""} position={position} src={src} />;
}

export function ProductCrop({
  src,
  alt,
  position,
  className,
}: {
  src: string;
  alt: string;
  position: CropPosition;
  className?: string;
}) {
  return (
    <div className={`product-crop product-crop--${position} ${className ?? ""}`}>
      <img
        alt={alt}
        className="product-crop__image"
        height={1024}
        loading="lazy"
        src={src}
        width={1024}
      />
    </div>
  );
}

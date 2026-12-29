import { ShoppingBag } from "lucide-react";

export function BrandMark() {
  return (
    <span className="relative inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-blue text-primary-foreground shadow-md shadow-brand-blue/25">
      <ShoppingBag aria-hidden="true" className="size-11 stroke-[2.4]" />
      <span className="absolute top-[19px] text-lg font-black italic leading-none">E</span>
    </span>
  );
}

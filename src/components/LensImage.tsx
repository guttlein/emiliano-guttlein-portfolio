import Image from "next/image";

/**
 * Project capture with a magnifier on fine pointers: a 2× copy clipped to a circle at --x/--y
 * (set by PointerFx). The copy is display:none on touch, so it is never downloaded there.
 */
export function LensImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div data-lens className="lens relative overflow-hidden border border-rule">
      <Image src={src} alt={alt} width={1280} height={800} sizes="(min-width: 1024px) 22rem, 100vw" className="h-auto w-full" />
      <Image src={src} alt="" aria-hidden="true" width={1280} height={800} sizes="44rem" className="lens-zoom" />
    </div>
  );
}

import Image from "next/image";

/**
 * Micro 3: project capture with a magnifier on fine pointers — a 2× copy clipped to a circle at --x/--y
 * (set by PointerFx). The copy is display:none on touch, so it is never downloaded there.
 */
export function LensImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div data-lens className="lens relative overflow-hidden">
      <Image src={src} alt={alt} width={1280} height={800} sizes="(min-width: 768px) 40rem, 100vw" className="block h-auto w-full" />
      <Image src={src} alt="" aria-hidden="true" width={1280} height={800} sizes="80rem" className="lens-zoom" />
    </div>
  );
}

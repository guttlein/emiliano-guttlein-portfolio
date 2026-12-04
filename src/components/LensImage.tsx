import Image from "next/image";

/**
 * Micro 3: project capture with a magnifier on fine pointers — a 180 px glass (light ring + shadow, as in the
 * artboard) that follows the pointer and shows the capture at 2× (--x/--y/--w set by PointerFx).
 * The glass is display:none on touch, so its 2× image is never downloaded there.
 */
export function LensImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div data-lens className="lens relative overflow-hidden">
      <Image src={src} alt={alt} width={1280} height={800} sizes="(min-width: 768px) 40rem, 100vw" className="block h-auto w-full" />
      <div aria-hidden="true" className="lens-glass">
        <Image src={src} alt="" width={1280} height={800} sizes="80rem" className="lens-zoom" />
      </div>
    </div>
  );
}

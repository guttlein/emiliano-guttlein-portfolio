import Image from "next/image";
import { Deferred } from "@/components/Deferred";

// Captures of our apps (public/projects): web demos at 1280×800, the mobile app as a tall phone screen.
const WEB = [1280, 800] as const;
const PHONE = [933, 2000] as const;
const shots: [string, readonly [number, number]][] = [
  ["optica-home", WEB],
  ["nephalem-calculator", WEB],
  ["dos-llaves-descubrir", PHONE],
  ["optica-tienda", WEB],
  ["nephalem-map", WEB],
  ["optica-producto", WEB],
  ["nephalem-home", WEB],
  ["nephalem-tierlist", WEB],
  ["dos-llaves-descubrir", PHONE],
  ["nephalem-guides", WEB],
  ["nephalem-comparator", WEB],
];

/** Signature 2: dark panel of app captures in 4 columns drifting in opposite directions on scroll (CSS view timeline). */
export function ProjectWall() {
  return (
    <div aria-hidden="true" className="relative h-[26rem] overflow-hidden rounded-[20px] bg-ink md:h-[38.75rem]">
      {/* 2 columns on phones (4 tiny ones leave the panel half empty), 4 from md up.
          Deferred: the dark panel paints with the page; the captures load only when it scrolls into view. */}
      <Deferred className="grid h-full grid-cols-2 gap-3 px-3 md:grid-cols-4 md:gap-5 md:px-10">
        {[0, 1, 2, 3].map((col) => (
          <div key={col} className={`wall-col flex-col gap-3 pt-5 md:flex md:gap-5 ${col < 2 ? "flex" : "hidden"}`}>
            {[0, 1, 2, 3, 4].map((k) => {
              const [shot, [width, height]] = shots[(col * 3 + k) % shots.length]!;
              return (
                <div key={k} className="overflow-hidden rounded-[10px] border border-line-2/40 shadow-[0_10px_28px_-14px_rgba(0,0,0,.5)]">
                  <Image src={`/projects/${shot}.webp`} alt="" width={width} height={height} sizes="(min-width: 768px) 25vw, 50vw" className="block h-auto w-full" />
                </div>
              );
            })}
          </div>
        ))}
      </Deferred>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#141414_0%,rgba(20,20,20,0)_22%,rgba(20,20,20,0)_70%,#141414_100%)]" />
    </div>
  );
}

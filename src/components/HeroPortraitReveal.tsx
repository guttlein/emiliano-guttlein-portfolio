import Image from "next/image";
import portraitHero from "@/assets/portrait-hero.jpg";

/**
 * "Emiliano [portrait] Guttlein." — on the first visit of a session (md+), the words part from the
 * center while the portrait opens. CSS only (globals.css); the server HTML is the final state, so
 * the text paints immediately. Mobile: portrait on top, name on two lines, no separation.
 */
export function HeroPortraitReveal({ name }: { name: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <h1
      id="hero-title"
      className="mt-10 flex flex-col items-start font-mono text-[clamp(3rem,13vw,7rem)] leading-[0.9] font-medium tracking-tight uppercase md:flex-row md:items-center md:gap-[0.3em] md:text-[min(7.4vw,5.6rem)]"
    >
      {/* Flex items drop the space between words from the accessible name, so it is given whole here. */}
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="hero-word-l">
        {first}
      </span>
      {/* Paper is baked into the file, so it needs no blend mode; alt="" because the name is the text. */}
      <span className="hero-portrait order-first mb-6 h-45 w-36 shrink-0 overflow-hidden md:order-none md:mb-0 md:h-[2em] md:w-[1.6em]">
        <Image src={portraitHero} alt="" preload sizes="9rem" className="h-full w-full object-cover" />
      </span>
      <span aria-hidden="true" className="hero-word-r">
        {rest.join(" ")}
        <span className="text-accent">.</span>
      </span>
    </h1>
  );
}

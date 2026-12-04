import Image from "next/image";
import portraitHero from "@/assets/portrait-hero.jpg";

/**
 * Signature 1: "Emiliano [portrait] Guttlein." — on the first visit of a session (md+), the words part
 * from the center while the portrait opens, once the photo is ready. CSS transitions driven by
 * html[data-intro] (layout script + the script below). Without JS the final state shows directly.
 * Mobile: portrait on top, name on two lines, no separation.
 */
export function HeroPortraitReveal({ name }: { name: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <>
      <h1
        id="hero-title"
        className="mt-7 flex flex-col items-center text-[clamp(3rem,14vw,4.5rem)] leading-none font-semibold tracking-[-0.055em] md:flex-row md:gap-[0.29em] md:text-[clamp(3.5rem,7.2vw,6rem)]"
      >
        {/* Flex items drop the space between words from the accessible name, so it is given whole here. */}
        <span className="sr-only">{name}</span>
        <span aria-hidden="true" className="hero-word-l">
          {first}
        </span>
        <span className="hero-portrait order-first mb-6 h-45 w-36 shrink-0 overflow-hidden rounded-[14px] md:order-none md:mb-0 md:h-[3.125em] md:w-[2.5em]">
          <Image src={portraitHero} alt="" preload sizes="(min-width: 768px) 15rem, 9rem" className="h-full w-full object-cover" />
        </span>
        <span aria-hidden="true" className="hero-word-r">
          {rest.join(" ")}
          <span className="text-accent">.</span>
        </span>
      </h1>
      {/* Runs while the HTML is parsed: open the intro only once the portrait is decoded, so the photo is
          there when the frame opens (on Vercel the first AVIF can take over a second to generate). */}
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var i=document.querySelector("#hero-title img"),p=window.egIntro;if(!i||!p)return;(i.decode?i.decode():Promise.resolve()).then(p,p)})()`,
        }}
      />
    </>
  );
}

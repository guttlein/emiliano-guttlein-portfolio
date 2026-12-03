import Image from "next/image";

// Captures of the live demos (public/projects). Alternating dark/light keeps the wall from banding.
const shots = [
  "nephalem-home",
  "optica-home",
  "nephalem-calculator",
  "optica-tienda",
  "nephalem-map",
  "optica-producto",
  "nephalem-tierlist",
  "nephalem-guides",
  "nephalem-comparator",
];

/** Decorative wall behind the Projects heading: 4 columns drifting in opposite directions on scroll (CSS view timeline). */
export function ProjectWall() {
  return (
    <div aria-hidden="true" className="project-wall absolute inset-0 grid grid-cols-4 gap-3 px-3 opacity-50">
      {[0, 1, 2, 3].map((col) => (
        <div key={col} className="wall-col flex flex-col gap-3">
          {[0, 1, 2, 3].map((k) => {
            const shot = shots[(col + 4 * k) % shots.length];
            return <Image key={k} src={`/projects/${shot}.webp`} alt="" width={1280} height={800} sizes="25vw" className="h-auto w-full" />;
          })}
        </div>
      ))}
    </div>
  );
}

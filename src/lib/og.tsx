import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

const asset = (name: string) => readFile(join(process.cwd(), "src/assets", name));
const font = asset("ibm-plex-mono-latin-500-normal.woff");
const portraitSrc = asset("portrait-og.jpg").then((b) => `data:image/jpeg;base64,${b.toString("base64")}`); // paper baked in: next/og ignores mix-blend-mode
const PORTRAIT_H = 470; // portrait-og.jpg is 740×850; 470 keeps it below the top rule
const PORTRAIT_W = Math.round((PORTRAIT_H * 740) / 850);

/** Shared "signal over noise" card: paper, ink, red accent, mono type. `portrait` adds the photo on the right. */
export async function ogCard({ kicker, title, subtitle, footer, portrait = false }: { kicker: string; title: string; subtitle: string; footer: string; portrait?: boolean }) {
  const words = title.split(" ");
  const textWidth = portrait ? ogSize.width - 72 - PORTRAIT_W - 72 : undefined;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", background: "#f2efe8", color: "#141414", padding: 72, fontFamily: "Plex Mono" }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #141414", paddingBottom: 20, fontSize: 24, letterSpacing: 4, textTransform: "uppercase" }}>
          <span>EG / {kicker}</span>
          {/* Drawn square: "■" is not in the Plex Mono subset and rendered as tofu. */}
          <span style={{ width: 16, height: 16, marginTop: 6, background: "#c2261b" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center", maxWidth: textWidth }}>
          {/* One span per word so long titles wrap and the cursor stays glued to the last word. */}
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: title.length > 18 ? 72 : 104, lineHeight: 1, textTransform: "uppercase" }}>
            {words.map((word, i) => (
              <span key={i} style={{ display: "flex", marginRight: i < words.length - 1 ? "0.6em" : 0 }}>
                {word}
                {i === words.length - 1 && <span style={{ color: "#c2261b" }}>_</span>}
              </span>
            ))}
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#57534c", maxWidth: 1000 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#57534c", borderTop: "1px solid #cfc8b8", paddingTop: 20, maxWidth: textWidth }}>{footer}</div>
        {portrait && (
          // Fades out at the bottom edge, like the About section.
          // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> only
          <img
            src={await portraitSrc}
            width={PORTRAIT_W}
            height={PORTRAIT_H}
            alt=""
            style={{ position: "absolute", right: 48, bottom: 0, maskImage: "linear-gradient(to bottom, black 80%, transparent)" }}
          />
        )}
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Plex Mono", data: await font, weight: 500, style: "normal" }] },
  );
}

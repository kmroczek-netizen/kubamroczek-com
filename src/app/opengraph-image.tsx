import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { ogFonts } from "@/lib/ogFonts";

export const alt = "Kuba Mroczek, MechE @ Michigan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#121314";
const GRAPHITE = "#5C6064";
const BLUE = "#1D3BD1";

export default async function OgImage() {
  const cells: [string, string][] = [
    ["DRAWN BY", "K. MROCZEK"],
    ["PART NO.", "KM-000"],
    ["SCHOOL", "U. OF MICHIGAN"],
    ["URL", site.url.replace("https://", "").toUpperCase()],
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          backgroundColor: "#F4F4F1",
          backgroundImage:
            "linear-gradient(to right, #CFCFC8 1px, transparent 1px), linear-gradient(to bottom, #CFCFC8 1px, transparent 1px), linear-gradient(to right, #E8E8E3 1px, transparent 1px), linear-gradient(to bottom, #E8E8E3 1px, transparent 1px)",
          backgroundSize: "40px 40px, 40px 40px, 8px 8px, 8px 8px",
          border: `2px solid ${INK}`,
        }}
      >
        <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 22, color: GRAPHITE, letterSpacing: 2 }}>PORTFOLIO / REV 2026.11</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 150, color: INK, lineHeight: 0.95, letterSpacing: -2, transform: "scaleX(1.12)", transformOrigin: "left" }}>
            Kuba Mroczek
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 28 }}>
            <div style={{ width: 44, height: 4, backgroundColor: BLUE, marginRight: 18 }} />
            <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 34, color: INK, letterSpacing: 1 }}>MechE @ Michigan</div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", border: `2px solid ${INK}`, backgroundColor: "#FBFBF9", width: 460 }}>
            {cells.map(([k, v], i) => (
              <div key={k} style={{ display: "flex", borderTop: i ? `1px solid ${INK}` : "none" }}>
                <div style={{ display: "flex", width: 150, padding: "8px 12px", borderRight: `1px solid ${INK}`, fontFamily: "Plex Mono", fontSize: 15, color: GRAPHITE }}>{k}</div>
                <div style={{ display: "flex", padding: "8px 12px", fontFamily: "Plex Mono", fontSize: 15, color: INK }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}

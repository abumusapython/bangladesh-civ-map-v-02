import { ImageResponse } from "next/og";
import { districts } from "@/lib/districts";
import { terrains } from "@/lib/game";

export const alt = "Bangladesh Atlas: hex map of 64 districts";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share preview for LinkedIn / X / WhatsApp: a mini hex board plus the title.
export default function OgImage() {
  const s = 26;
  const w = Math.sqrt(3) * s;
  const h = 1.5 * s;
  const pts = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 180) * (60 * i - 30);
      return `${cx + (s - 1) * Math.cos(a)},${cy + (s - 1) * Math.sin(a)}`;
    }).join(" ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #0b1622, #143349)",
          color: "#f1e9d2",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 64, width: 640 }}>
          <div style={{ fontSize: 26, color: "#9fb0bf", letterSpacing: 4 }}>2D / 3D INTERACTIVE MAP</div>
          <div style={{ fontSize: 68, color: "#e8c46a", lineHeight: 1.05, marginTop: 16 }}>
            Bangladesh Atlas
          </div>
          <div style={{ fontSize: 28, marginTop: 24, color: "#d7cfb8" }}>
            64 districts · Census 2022 data · Next.js + MapLibre
          </div>
        </div>
        <svg width="520" height="630" viewBox="0 0 520 630">
          {districts.map((d) => {
            const cx = 50 + w * (d.q + (d.r & 1 ? 0.5 : 0));
            const cy = 60 + h * d.r * 1.3;
            return <polygon key={d.id} points={pts(cx, cy)} fill={terrains[d.terrain].color} stroke="#0b1622" strokeWidth="2" />;
          })}
        </svg>
      </div>
    ),
    size,
  );
}

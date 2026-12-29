import { ImageResponse } from "next/og";

export const alt =
  "Kaptions (kaptions.in) — Free Browser Video Caption Generator";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "58px 64px",
          background:
            "radial-gradient(circle at 18% 18%, #1d4ed8 0%, #0a1638 48%, #060913 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #267cff 0%, #0568fd 60%, #0342b8 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid rgba(255,255,255,0.28)",
            }}
          >
            <span style={{ fontSize: "34px", fontWeight: 800, color: "#ffffff" }}>
              K
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "34px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Kaptions
            </span>
            <span style={{ fontSize: "19px", color: "#93c5fd", fontWeight: 600 }}>
              kaptions.in
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            Generate Captions in Seconds.
          </div>
          <div style={{ fontSize: "27px", color: "#cbd5e1", lineHeight: 1.35 }}>
            Browser-only video caption generator for 22 Indian languages &amp; English.
            No sign-up, no watermarks, and 100% free.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {[
            "23 Languages",
            "120 Styles",
            "1080p MP4 & SRT/VTT",
            "$0 Forever",
          ].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "10px 20px",
                borderRadius: "999px",
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.22)",
                fontSize: "20px",
                fontWeight: 600,
                color: "#facc15",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}

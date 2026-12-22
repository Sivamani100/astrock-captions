import React from "react";

const ROWS = 24;
const COLS = 30;

function sampleWaveColor(r: number, c: number): { color: string; opacity: number } | null {
  const nx = c / (COLS - 1);
  const ny = r / (ROWS - 1);

  // Silhouette: stylized soundwave / caption-bars pulse rising from bottom center
  const dx = Math.abs(nx - 0.5);
  const barWave =
    0.22 +
    0.58 * Math.exp(-dx * dx * 12) * (0.78 + 0.22 * Math.cos(nx * Math.PI * 10));
  const topEdge = 1 - barWave;

  if (ny < topEdge) return null;

  // Ordered Bayer-like dither near the silhouette crest
  const distFromEdge = ny - topEdge;
  const bayer = ((r * 3 + c * 5) % 4) / 4;
  if (distFromEdge < 0.14 && distFromEdge < bayer * 0.14) {
    return null;
  }

  // Color transition matching Concat's blue -> ice -> coral -> tangerine dither palette
  if (ny < 0.34) return { color: "#1d6fff", opacity: 0.92 };
  if (ny < 0.52) return { color: "#68a8ff", opacity: 0.94 };
  if (ny < 0.66) return { color: "#dce6ff", opacity: 0.9 };
  if (ny < 0.82) return { color: "#ff7276", opacity: 0.94 };
  return { color: "#ffa23c", opacity: 0.96 };
}

export function DitherWaveMark() {
  const dots: Array<{ x: number; y: number; color: string; opacity: number }> = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const sample = sampleWaveColor(r, c);
      if (sample) {
        dots.push({
          x: c * 10 + 2,
          y: r * 10 + 2,
          color: sample.color,
          opacity: sample.opacity,
        });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`}
      aria-hidden="true"
      className="h-56 w-auto max-w-none translate-y-2 xl:h-[90%] xl:translate-y-4"
    >
      {dots.map((d, idx) => (
        <rect
          key={idx}
          x={d.x}
          y={d.y}
          width="6.5"
          height="6.5"
          rx="1.5"
          fill={d.color}
          opacity={d.opacity}
        />
      ))}
    </svg>
  );
}

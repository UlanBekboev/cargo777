import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(
  _req: Request,
  { params }: { params: { size: string } }
) {
  const size = parseInt(params.size) || 192;
  const fontSize = Math.floor(size * 0.22);
  const iconSize = Math.floor(size * 0.42);
  const radius  = Math.floor(size * 0.2);

  return new ImageResponse(
    (
      <div
        style={{
          width: size,
          height: size,
          background: "#0f172a",
          borderRadius: Math.floor(size * 0.18),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: Math.floor(size * 0.04),
        }}
      >
        <div
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: radius,
            background: "linear-gradient(135deg, #fbbf24, #d97706)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: iconSize * 0.55,
            color: "#0f172a",
          }}
        >
          ✈
        </div>
        <div
          style={{
            fontFamily: "Arial Black, sans-serif",
            fontWeight: 900,
            fontSize,
            color: "#f59e0b",
            letterSpacing: size * 0.01,
          }}
        >
          КАРГО 777
        </div>
      </div>
    ),
    { width: size, height: size }
  );
}

import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          borderRadius: 40,
          background: "#0f172a",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            background: "linear-gradient(135deg, #f59e0b, #d97706)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 36,
            color: "#0f172a",
            fontWeight: 900,
          }}
        >
          ✈
        </div>
        <div
          style={{
            fontFamily: "Arial Black, sans-serif",
            fontWeight: 900,
            fontSize: 28,
            color: "#f59e0b",
            letterSpacing: 2,
          }}
        >
          777
        </div>
      </div>
    ),
    { ...size }
  );
}

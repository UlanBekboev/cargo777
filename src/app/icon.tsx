import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: "linear-gradient(135deg, #f59e0b, #d97706)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Arial Black, sans-serif",
          fontWeight: 900,
          fontSize: 11,
          color: "#0f172a",
          letterSpacing: "-0.5px",
        }}
      >
        777
      </div>
    ),
    { ...size }
  );
}

"use client";
import { useEffect, useRef } from "react";

interface City {
  id: string;
  x: number;
  y: number;
  isHub?: boolean;
}

interface Traveler {
  fromCity: City;
  toCity: City;
  progress: number;
  speed: number;
  color: string;
  size: number;
}

// Approximate Mercator x/y positions on a 1000×480 canvas
const CITIES: City[] = [
  { id: "bishkek",  x: 660, y: 188, isHub: true },
  { id: "beijing",  x: 810, y: 178 },
  { id: "shanghai", x: 835, y: 215 },
  { id: "guangzhou",x: 820, y: 238 },
  { id: "istanbul", x: 545, y: 180 },
  { id: "dubai",    x: 598, y: 240 },
  { id: "paris",    x: 488, y: 155 },
  { id: "newyork",  x: 222, y: 175 },
  { id: "moscow",   x: 572, y: 142 },
  { id: "almaty",   x: 672, y: 200 },
];

const ROUTES = [
  ["beijing",   "bishkek"],
  ["shanghai",  "bishkek"],
  ["guangzhou", "bishkek"],
  ["istanbul",  "bishkek"],
  ["dubai",     "bishkek"],
  ["paris",     "bishkek"],
  ["newyork",   "bishkek"],
  ["moscow",    "bishkek"],
  ["almaty",    "bishkek"],
];

// Quadratic bezier control point (arc above midpoint)
function ctrlPoint(ax: number, ay: number, bx: number, by: number) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.sqrt(dx * dx + dy * dy);
  // Push control point upward by ~20% of distance
  return { cx: mx - (dy / dist) * dist * 0.22, cy: my + (dx / dist) * dist * 0.22 };
}

// Point on a quadratic bezier at t
function bezier(ax: number, ay: number, cx: number, cy: number, bx: number, by: number, t: number) {
  const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
  const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
  return { x, y };
}

export default function RouteMap({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    const travelers: Traveler[] = [];

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    // Scale city coords to canvas logical size
    function sc(city: City) {
      const w = canvas!.offsetWidth;
      const h = canvas!.offsetHeight;
      return { x: (city.x / 1000) * w, y: (city.y / 480) * h };
    }

    // Spawn travelers
    ROUTES.forEach(([fid, tid]) => {
      const from = CITIES.find(c => c.id === fid)!;
      const to   = CITIES.find(c => c.id === tid)!;
      travelers.push({
        fromCity: from,
        toCity:   to,
        progress: Math.random(),
        speed:    0.0008 + Math.random() * 0.0006,
        color:    Math.random() > 0.4 ? "#F59E0B" : "#60A5FA",
        size:     2.5 + Math.random() * 1.5,
      });
      // Two travelers per route
      travelers.push({
        fromCity: from,
        toCity:   to,
        progress: Math.random(),
        speed:    0.0005 + Math.random() * 0.0005,
        color:    "#FCD34D",
        size:     2,
      });
    });

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      // Draw route arcs
      ROUTES.forEach(([fid, tid]) => {
        const from = sc(CITIES.find(c => c.id === fid)!);
        const to   = sc(CITIES.find(c => c.id === tid)!);
        const { cx, cy } = ctrlPoint(from.x, from.y, to.x, to.y);

        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(cx, cy, to.x, to.y);
        const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
        grad.addColorStop(0, "rgba(245,158,11,0.06)");
        grad.addColorStop(0.5, "rgba(245,158,11,0.18)");
        grad.addColorStop(1, "rgba(245,158,11,0.35)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Draw city dots
      CITIES.forEach(city => {
        const { x, y } = sc(city);
        const r = city.isHub ? 6 : 3.5;

        if (city.isHub) {
          // Pulsing glow for hub
          const t = (Date.now() % 2000) / 2000;
          const pulseR = r + 4 + Math.sin(t * Math.PI * 2) * 3;
          const glow = ctx.createRadialGradient(x, y, 0, x, y, pulseR);
          glow.addColorStop(0, "rgba(245,158,11,0.4)");
          glow.addColorStop(1, "rgba(245,158,11,0)");
          ctx.beginPath();
          ctx.arc(x, y, pulseR, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }

        // Outer ring
        ctx.beginPath();
        ctx.arc(x, y, r + 2, 0, Math.PI * 2);
        ctx.strokeStyle = city.isHub ? "rgba(245,158,11,0.5)" : "rgba(96,165,250,0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Core dot
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = city.isHub ? "#F59E0B" : "#60A5FA";
        ctx.fill();
      });

      // Move and draw travelers
      travelers.forEach(tr => {
        tr.progress += tr.speed;
        if (tr.progress > 1) tr.progress = 0;

        const from = sc(tr.fromCity);
        const to   = sc(tr.toCity);
        const { cx, cy } = ctrlPoint(from.x, from.y, to.x, to.y);
        const { x, y } = bezier(from.x, from.y, cx, cy, to.x, to.y, tr.progress);

        // Glow
        const g = ctx.createRadialGradient(x, y, 0, x, y, tr.size * 3);
        g.addColorStop(0, tr.color + "cc");
        g.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(x, y, tr.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(x, y, tr.size, 0, Math.PI * 2);
        ctx.fillStyle = tr.color;
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "100%" }}
    />
  );
}

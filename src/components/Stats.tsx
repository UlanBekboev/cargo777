"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useLang } from "@/lib/LangContext";
import { Users, PackageCheck, Globe2, Award, type LucideIcon } from "lucide-react";

function useCountUp(end: number, duration: number, started: boolean) {
  const [count, setCount] = useState(0);
  const raf = useRef<number>(0);
  useEffect(() => {
    if (!started) return;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - t0) / (duration * 1000), 1);
      setCount(Math.floor((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) raf.current = requestAnimationFrame(step);
      else setCount(end);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [started, end, duration]);
  return count;
}

const ICONS: LucideIcon[] = [Users, PackageCheck, Globe2, Award];
const STATS = [
  { value: 12400, suffix: "+", color: "text-gold-500",    bg: "bg-gold-500/10 border-gold-500/20",       bgL: "bg-gold-50 border-gold-200"     },
  { value: 850,   suffix: "+", color: "text-sky-500",     bg: "bg-sky-500/10 border-sky-500/20",         bgL: "bg-sky-50 border-sky-200"       },
  { value: 4,     suffix: "",  color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20", bgL: "bg-emerald-50 border-emerald-200"},
  { value: 7,     suffix: "",  color: "text-violet-500",  bg: "bg-violet-500/10 border-violet-500/20",   bgL: "bg-violet-50 border-violet-200" },
];

function StatItem({ idx, label, started }: { idx: number; label: string; started: boolean }) {
  const s = STATS[idx];
  const Icon = ICONS[idx];
  const count = useCountUp(s.value, 2.5, started);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={started ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: idx * 0.1, duration: 0.5 }}
      className="flex flex-col items-center text-center group"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 border
        transition-all duration-300 group-hover:scale-110 ${s.bg} light:${s.bgL}`}>
        <Icon size={22} className={s.color} strokeWidth={1.5} />
      </div>
      <div className={`text-4xl lg:text-5xl font-black mb-1 ${s.color}`}>
        {count.toLocaleString()}{s.suffix}
      </div>
      <div className="text-sm" style={{ color: "var(--fg-2)" }}>{label}</div>
    </motion.div>
  );
}

export default function Stats() {
  const { t } = useLang();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 });
  const labels = [t.stats.clients, t.stats.deliveries, t.stats.countries, t.stats.years];

  return (
    <section className="relative py-14 overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent light:via-gold-500/20" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent light:via-gold-500/20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map((_, i) => <StatItem key={i} idx={i} label={labels[i]} started={inView} />)}
        </div>
      </div>
    </section>
  );
}

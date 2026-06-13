"use client";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useLang } from "@/lib/LangContext";
import { BadgeDollarSign, Zap, ShieldCheck, MapPin, Headphones, FileCheck, type LucideIcon } from "lucide-react";

const ICONS: LucideIcon[] = [BadgeDollarSign, Zap, ShieldCheck, MapPin, Headphones, FileCheck];

export default function Advantages() {
  const { t } = useLang();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="advantages" className="relative py-24 overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
        w-[700px] h-[350px] bg-gold-500/4 blur-3xl rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">

          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:sticky lg:top-28"
          >
            <span className="inline-block px-4 py-1.5 bg-gold-500/10 light:bg-gold-100 border border-gold-500/20 light:border-gold-300
              rounded-full text-gold-500 text-xs font-semibold tracking-widest uppercase mb-4">
              Why Us
            </span>
            <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight" style={{ color: "var(--fg)" }}>
              {t.advantages.title}
            </h2>
            <p className="text-lg leading-relaxed mb-10" style={{ color: "var(--fg-2)" }}>
              {t.howItWorks.subtitle}
            </p>

            {/* Animated globe */}
            <div className="relative w-64 h-64 hidden lg:flex items-center justify-center">
              {[100, 80, 60].map((size, i) => (
                <div key={i} className="absolute rounded-full border border-gold-500/15 light:border-gold-300/40"
                  style={{ width: size * 2, height: size * 2, animation: `spin ${20 + i * 5}s linear infinite ${i % 2 ? "reverse" : ""}` }} />
              ))}
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-500/5
                light:from-gold-100 light:to-white border border-gold-500/30 light:border-gold-300
                light:shadow-md flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-9 h-9 text-gold-500" stroke="currentColor" strokeWidth={1.3}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
              </div>
              {[0, 72, 144, 216, 288].map((deg, i) => (
                <motion.div
                  key={i}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 15 + i * 2, repeat: Infinity, ease: "linear" }}
                  className="absolute w-3 h-3 rounded-full bg-gold-400/70 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                  style={{
                    left: `calc(50% + ${Math.cos((deg * Math.PI) / 180) * 100}px)`,
                    top:  `calc(50% + ${Math.sin((deg * Math.PI) / 180) * 100}px)`,
                    transform: "translate(-50%,-50%)",
                  }}
                />
              ))}
            </div>
          </motion.div>

          {/* Right grid */}
          <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.advantages.items.map((item, i) => {
              const Icon = ICONS[i];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={inView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: i * 0.09, duration: 0.4 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="p-5 rounded-2xl border transition-all duration-300 group cursor-default
                    hover:border-gold-500/30 light:hover:border-gold-300 light:hover:shadow-md light:shadow-sm"
                  style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
                >
                  <div className="w-10 h-10 rounded-xl bg-gold-500/10 light:bg-gold-100 border border-gold-500/20 light:border-gold-200
                    flex items-center justify-center mb-3 group-hover:bg-gold-500/15 transition-colors">
                    <Icon size={18} className="text-gold-500" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-bold mb-1 group-hover:text-gold-500 transition-colors text-sm"
                    style={{ color: "var(--fg)" }}>
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--fg-2)" }}>{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

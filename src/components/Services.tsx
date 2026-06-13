"use client";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useLang } from "@/lib/LangContext";
import { PlaneTakeoff, Ship, Train, Truck, ShoppingCart, Search, type LucideIcon } from "lucide-react";

const ICONS: LucideIcon[] = [PlaneTakeoff, Ship, Train, Truck, ShoppingCart, Search];

const ACCENTS = [
  { dark: "from-sky-500/15 to-sky-500/5 border-sky-500/20 hover:border-sky-400/50",   light: "light:from-sky-50 light:to-sky-50/80 light:border-sky-200 light:hover:border-sky-400",   icon: "text-sky-500"     },
  { dark: "from-blue-500/15 to-blue-500/5 border-blue-500/20 hover:border-blue-400/50", light: "light:from-blue-50 light:to-blue-50/80 light:border-blue-200 light:hover:border-blue-400", icon: "text-blue-500"    },
  { dark: "from-orange-500/15 to-orange-500/5 border-orange-500/20 hover:border-orange-400/50", light: "light:from-orange-50 light:to-orange-50/80 light:border-orange-200 light:hover:border-orange-400", icon: "text-orange-500" },
  { dark: "from-amber-500/15 to-amber-500/5 border-amber-500/20 hover:border-amber-400/50", light: "light:from-amber-50 light:to-amber-50/80 light:border-amber-200 light:hover:border-amber-400", icon: "text-amber-500"  },
  { dark: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 hover:border-emerald-400/50", light: "light:from-emerald-50 light:to-emerald-50/80 light:border-emerald-200 light:hover:border-emerald-400", icon: "text-emerald-500"},
  { dark: "from-violet-500/15 to-violet-500/5 border-violet-500/20 hover:border-violet-400/50", light: "light:from-violet-50 light:to-violet-50/80 light:border-violet-200 light:hover:border-violet-400", icon: "text-violet-500"},
];

export default function Services() {
  const { t } = useLang();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="services" className="relative py-24 overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 light:bg-gold-500/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 bg-gold-500/10 light:bg-gold-100 border border-gold-500/20 light:border-gold-300
            rounded-full text-gold-500 text-xs font-semibold tracking-widest uppercase mb-4">
            Services
          </span>
          <h2 className="text-4xl lg:text-5xl font-black mb-4" style={{ color: "var(--fg)" }}>
            {t.services.title}
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "var(--fg-2)" }}>
            {t.services.subtitle}
          </p>
        </motion.div>

        {/* Cards */}
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {t.services.items.map((item, i) => {
            const Icon = ICONS[i];
            const a = ACCENTS[i];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                whileHover={{ y: -7, scale: 1.015 }}
                className={`group relative p-6 rounded-2xl border bg-gradient-to-br backdrop-blur-sm
                  transition-all duration-300 cursor-default overflow-hidden
                  light:shadow-sm light:hover:shadow-md ${a.dark} ${a.light}`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/3 rounded-bl-3xl rounded-tr-2xl
                  opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4
                  bg-white/5 light:bg-white border border-white/10 light:border-gray-100
                  light:shadow-sm group-hover:bg-white/10 transition-all ${a.icon}`}>
                  <Icon size={22} strokeWidth={1.5} />
                </div>

                <h3 className="font-bold text-lg mb-2 group-hover:text-gold-500 transition-colors"
                  style={{ color: "var(--fg)" }}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--fg-2)" }}>
                  {item.desc}
                </p>

                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold ${a.icon}`}>{item.price}</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-400 group-hover:text-gray-600 transition-colors">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

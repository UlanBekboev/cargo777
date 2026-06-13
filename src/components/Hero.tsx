"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useLang } from "@/lib/LangContext";
import { useTheme } from "@/lib/ThemeContext";
import { ArrowRight, Calculator, ChevronDown } from "lucide-react";
import RouteMap from "./RouteMap";

function CSSFlag({ code, label }: { code: string; label: string }) {
  const colors: Record<string, string> = { CN: "bg-red-600", TR: "bg-red-500", US: "bg-blue-800", EU: "bg-blue-700" };
  return (
    <motion.div
      whileHover={{ scale: 1.08, y: -3 }}
      className="flex items-center gap-2 px-4 py-2 rounded-full border
        border-white/15 bg-white/8 backdrop-blur-sm
        light:border-slate-200 light:bg-white light:shadow-sm
        text-sm font-medium cursor-default
        text-gray-200 light:text-slate-700 transition-colors"
    >
      <span className={`w-3.5 h-2.5 rounded-sm inline-block flex-shrink-0 ${colors[code]}`} />
      {label}
    </motion.div>
  );
}

export default function Hero() {
  const { t } = useLang();
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <section id="home" className="relative min-h-screen flex flex-col overflow-hidden">

      {/* ── Photo background ── */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1920&q=55"
          alt="Cargo aircraft"
          fill
          priority
          className="object-cover object-center"
          style={{ opacity: isLight ? 0.12 : 0.18 }}
        />
        {/* Dark mode overlays */}
        {!isLight && (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-navy-900/60 via-transparent to-navy-900" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-900/70 via-transparent to-navy-900/40" />
          </>
        )}
        {/* Light mode overlay — almost transparent */}
        {isLight && (
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-surface-50/80" />
        )}
      </div>

      {/* ── Grid ── */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          opacity: isLight ? 0.025 : 0.04,
          backgroundImage:
            "linear-gradient(rgba(245,158,11,1) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(245,158,11,1) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* ── Route map ── */}
      <div className="absolute bottom-0 left-0 right-0 h-[55%] z-0"
        style={{ opacity: isLight ? 0.45 : 0.7 }}>
        <RouteMap className="w-full h-full" />
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 flex-1 flex items-center pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-3xl">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8 backdrop-blur-sm
                bg-gold-500/10 border border-gold-500/30 text-gold-500
                light:bg-gold-100 light:border-gold-300 light:text-gold-600"
            >
              <span className="w-2 h-2 bg-gold-500 rounded-full animate-pulse" />
              {t.hero.badge}
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-black leading-[1.05] tracking-tight mb-6"
            >
              {/* КАРГО — gold shimmer, same both themes */}
              <span
                className="block text-7xl sm:text-8xl lg:text-[8.5rem]"
                style={{
                  background: "linear-gradient(135deg,#F59E0B 0%,#FCD34D 45%,#F59E0B 60%,#D97706 100%)",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  animation: "shimmer 3.5s linear infinite",
                  filter: "drop-shadow(0 0 25px rgba(245,158,11,0.35))",
                }}
              >
                {t.hero.title1}
              </span>

              {/* ДОСТАВКА — white dark / navy light */}
              <span
                className="block text-4xl sm:text-5xl lg:text-6xl mt-1 tracking-[0.25em] font-black
                  text-white light:text-navy-900 transition-colors"
              >
                {t.hero.title2}
              </span>

              {/* ИЗ КИТАЯ — tri-color gradient */}
              <span
                className="block text-2xl sm:text-3xl lg:text-4xl mt-3 tracking-[0.18em] font-bold"
                style={{
                  background: isLight
                    ? "linear-gradient(90deg,#DC2626,#D97706,#1D4ED8)"
                    : "linear-gradient(90deg,#F87171,#F59E0B,#60A5FA)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {t.hero.title3}
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-lg sm:text-xl max-w-xl mb-8 leading-relaxed
                text-gray-300 light:text-slate-700 transition-colors"
            >
              {t.hero.subtitle}
            </motion.p>

            {/* Country pills */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-2 mb-10"
            >
              {(["CN","TR","US","EU"] as const).map((code, i) => (
                <CSSFlag key={code} code={code} label={t.hero.countries[i]} />
              ))}
            </motion.div>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <motion.a
                href="#contact"
                whileHover={{ scale: 1.04, boxShadow: "0 0 40px rgba(245,158,11,0.45)" }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 px-8 py-4
                  bg-gradient-to-r from-gold-600 to-gold-400 text-navy-900 font-black
                  text-base rounded-2xl shadow-xl shadow-gold-500/30 transition-all"
              >
                {t.hero.cta}
                <ArrowRight size={18} />
              </motion.a>

              <motion.a
                href="#services"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 px-8 py-4
                  text-base rounded-2xl font-bold transition-all
                  bg-white/8 border border-gold-500/35 text-gold-400 backdrop-blur-sm hover:bg-white/15
                  light:bg-white light:border-gold-300 light:text-gold-600 light:hover:bg-gold-50 light:shadow-sm"
              >
                <Calculator size={18} />
                {t.hero.ctaSecondary}
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── Live route indicator ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="relative z-10 mx-auto mb-10 flex items-center gap-2 px-4 py-2 rounded-full text-xs
          bg-black/25 backdrop-blur-sm border border-white/10 text-gray-400
          light:bg-white/90 light:border-slate-200 light:text-slate-500 light:shadow-sm transition-colors"
      >
        <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-pulse" />
        Live cargo routes — Bishkek Hub active
        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
        className="relative z-10 flex flex-col items-center pb-6"
      >
        <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <ChevronDown size={22} className="text-gold-500/50 light:text-gold-600/60 transition-colors" />
        </motion.div>
      </motion.div>
    </section>
  );
}

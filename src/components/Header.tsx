"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "@/lib/LangContext";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { Menu, X, Sun, Moon, LayoutDashboard } from "lucide-react";

export default function Header() {
  const { t, locale, setLocale } = useLang();
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const [scrolled,    setScrolled]    = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: t.nav.home,       href: "#home" },
    { label: t.nav.services,   href: "#services" },
    { label: t.nav.howItWorks, href: "#how" },
    { label: t.calc.title,     href: "#calculator" },
    { label: t.nav.advantages, href: "#advantages" },
    { label: t.nav.contact,    href: "#contact" },
  ];

  const isLight = theme === "light";

  // ── Shared sub-components ─────────────────────────────────────
  const ThemeToggle = ({ className = "" }: { className?: string }) => (
    <motion.button
      onClick={toggle}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      aria-label="Toggle theme"
      className={`relative w-14 h-7 rounded-full border transition-all duration-300 flex items-center px-0.5 ${
        isLight ? "bg-blue-100 border-blue-200" : "bg-navy-700 border-white/10"
      } ${className}`}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 600, damping: 35 }}
        className={`w-6 h-6 rounded-full flex items-center justify-center shadow-md ${
          isLight
            ? "bg-gradient-to-br from-yellow-400 to-orange-400 ml-auto"
            : "bg-gradient-to-br from-slate-600 to-slate-800"
        }`}
      >
        {isLight
          ? <Sun size={13} className="text-white" />
          : <Moon size={13} className="text-slate-300" />}
      </motion.div>
    </motion.button>
  );

  const LangToggle = ({ className = "" }: { className?: string }) => (
    <div className={`flex items-center rounded-full p-0.5 border ${
      isLight ? "bg-gray-100 border-gray-200" : "bg-white/5 border-white/10"
    } ${className}`}>
      {(["ru", "ky"] as const).map(lang => (
        <button
          key={lang}
          onClick={() => setLocale(lang)}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
            locale === lang
              ? "bg-gold-500 text-navy-900"
              : isLight ? "text-slate-500 hover:text-slate-900" : "text-gray-400 hover:text-white"
          }`}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-md shadow-lg shadow-black/20 border-b" : ""
      } ${
        scrolled
          ? isLight ? "bg-white/97 border-gray-200" : "bg-navy-900/96 border-gold-500/20"
          : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">

          {/* Logo */}
          <motion.a href="#home" className="flex items-center gap-2.5 group" whileHover={{ scale: 1.04 }}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600
              flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5 text-white" strokeWidth={2.2}>
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.94 2.18 2 2 0 012.92.8h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L7.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
              </svg>
            </div>
            {/* Текст скрывается на < 380px */}
            <div className="max-[380px]:hidden">
              <span className={`font-black text-xl tracking-wider transition-colors ${isLight ? "text-navy-900" : "text-white"}`}>
                КАРГО
              </span>
              <span className="text-gold-400 font-black text-xl">777</span>
            </div>
          </motion.a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <a key={link.href} href={link.href}
                className={`px-4 py-2 text-sm font-medium transition-colors duration-200 relative group
                  ${isLight ? "text-slate-600 hover:text-gold-600" : "text-gray-300 hover:text-gold-400"}`}>
                {link.label}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gold-400
                  group-hover:w-4/5 transition-all duration-300" />
              </a>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">

            {/* Theme toggle — скрывается на < 450px, показывается в бургере */}
            <ThemeToggle className="max-[450px]:hidden" />

            {/* Language Toggle — скрывается на < 450px, показывается в бургере */}
            <LangToggle className="max-[450px]:hidden" />

            {/* Dashboard / CTA */}
            {user ? (
              <motion.a href="/dashboard"
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500
                  text-white font-bold text-sm rounded-full shadow-lg shadow-blue-500/25
                  hover:shadow-blue-500/45 transition-all duration-200">
                <LayoutDashboard size={14} />
                {user.uniqueCode}
              </motion.a>
            ) : (
              <motion.a href="/auth"
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-gold-600 to-gold-400
                  text-navy-900 font-bold text-sm rounded-full shadow-lg shadow-gold-500/25
                  hover:shadow-gold-500/45 transition-all duration-200">
                {t.nav.order}
              </motion.a>
            )}

            {/* Mobile burger */}
            <button
              className={`lg:hidden p-2 ${isLight ? "text-slate-700" : "text-white"}`}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`lg:hidden border-t backdrop-blur-xl
              ${isLight ? "bg-white/98 border-gray-200" : "bg-navy-900/98 border-gold-500/10"}`}
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              {navLinks.map(link => (
                <a key={link.href} href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3 px-4 rounded-lg transition-all text-sm font-medium
                    ${isLight
                      ? "text-slate-600 hover:text-gold-600 hover:bg-gold-50"
                      : "text-gray-300 hover:text-gold-400 hover:bg-white/5"}`}>
                  {link.label}
                </a>
              ))}

              {/* Тема и язык — только на < 450px (в хедере скрыты) */}
              <div className="min-[450px]:hidden flex items-center justify-between px-4 py-3
                border-t mt-1 border-white/10">
                <span className={`text-xs font-semibold ${isLight ? "text-slate-500" : "text-gray-400"}`}>
                  Тема / Язык
                </span>
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <LangToggle />
                </div>
              </div>

              <a href="#contact"
                onClick={() => setMobileOpen(false)}
                className="mt-1 py-3 px-4 bg-gradient-to-r from-gold-600 to-gold-400
                  text-navy-900 font-bold text-sm rounded-xl text-center">
                {t.nav.order}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

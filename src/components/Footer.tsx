"use client";
import { motion } from "framer-motion";
import { useLang } from "@/lib/LangContext";
import { MapPin, Phone, Mail, Clock, PlaneTakeoff } from "lucide-react";

const SOCIAL = [
  { label: "TG", href: "#", hoverClass: "hover:border-sky-400/50 hover:text-sky-500" },
  { label: "WA", href: "#", hoverClass: "hover:border-green-400/50 hover:text-green-500" },
  { label: "FB", href: "#", hoverClass: "hover:border-blue-400/50 hover:text-blue-500" },
  { label: "IG", href: "#", hoverClass: "hover:border-pink-400/50 hover:text-pink-500" },
];

export default function Footer() {
  const { t } = useLang();

  const navLinks = [
    { label: t.nav.home,       href: "#home" },
    { label: t.nav.services,   href: "#services" },
    { label: t.nav.howItWorks, href: "#how" },
    { label: t.nav.advantages, href: "#advantages" },
    { label: t.nav.contact,    href: "#contact" },
  ];

  return (
    <footer className="relative pt-16 pb-8 overflow-hidden border-t"
      style={{ background: "var(--bg-2)", borderColor: "var(--border)" }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/25 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600
                flex items-center justify-center shadow-lg shadow-gold-500/30">
                <PlaneTakeoff size={18} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="font-black text-xl tracking-wide" style={{ color: "var(--fg)" }}>
                КАРГО<span className="text-gold-500">777</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs mb-6" style={{ color: "var(--fg-2)" }}>
              {t.footer.desc}
            </p>
            <div className="flex gap-2">
              {SOCIAL.map(s => (
                <motion.a key={s.label} href={s.href} whileHover={{ scale: 1.12, y: -2 }}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center
                    text-xs font-bold transition-all ${s.hoverClass}`}
                  style={{ background: "var(--input-bg)", borderColor: "var(--border)", color: "var(--fg-2)" }}>
                  {s.label}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold mb-5 text-sm tracking-wider uppercase" style={{ color: "var(--fg)" }}>
              {t.footer.links}
            </h4>
            <ul className="space-y-2.5">
              {navLinks.map(link => (
                <li key={link.href}>
                  <a href={link.href}
                    className="text-sm hover:text-gold-500 transition-colors flex items-center gap-2 group"
                    style={{ color: "var(--fg-2)" }}>
                    <span className="w-1 h-1 rounded-full bg-gold-500/40 group-hover:bg-gold-500 transition-colors" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h4 className="font-bold mb-5 text-sm tracking-wider uppercase" style={{ color: "var(--fg)" }}>
              {t.footer.contacts}
            </h4>
            <ul className="space-y-3">
              {[
                { Icon: MapPin, text: t.footer.address },
                { Icon: Phone,  text: "+996 505 570 405", href: "tel:+996505570405" },
                { Icon: Mail,   text: "info@cargo777.kg", href: "mailto:info@cargo777.kg" },
                { Icon: Clock,  text: "09:00 – 21:00 (Пн–Вс)" },
              ].map(({ Icon, text, href }, i) => (
                <li key={i} className="flex items-center gap-3 text-sm group">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border"
                    style={{ background: "var(--input-bg)", borderColor: "var(--border)" }}>
                    <Icon size={13} className="text-gold-500/80" />
                  </div>
                  {href
                    ? <a href={href} className="hover:text-gold-500 transition-colors" style={{ color: "var(--fg-2)" }}>{text}</a>
                    : <span style={{ color: "var(--fg-2)" }}>{text}</span>
                  }
                </li>
              ))}
            </ul>

            <motion.a href="https://wa.me/996505570405" target="_blank" rel="noopener noreferrer"
              whileHover={{ scale: 1.04 }}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5
                bg-green-500/10 light:bg-green-50 border border-green-500/30 light:border-green-200
                text-green-500 text-sm font-bold rounded-xl hover:bg-green-500/20 transition-all">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              WhatsApp
            </motion.a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 border-t"
          style={{ borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--fg-3)" }}>
            © {new Date().getFullYear()} КАРГО777. {t.footer.rights}.
          </p>
          <p className="text-xs" style={{ color: "var(--fg-3)" }}>Powered by NurTech</p>
        </div>
      </div>
    </footer>
  );
}

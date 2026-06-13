"use client";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useLang } from "@/lib/LangContext";
import { ClipboardList, CreditCard, PackageCheck, Home } from "lucide-react";

const STEP_ICONS = [ClipboardList, CreditCard, PackageCheck, Home];

export default function HowItWorks() {
  const { t } = useLang();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="how" className="relative py-24 overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gold-500/[0.02] to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 bg-gold-500/10 light:bg-gold-100 border border-gold-500/20 light:border-gold-300
            rounded-full text-gold-500 text-xs font-semibold tracking-widest uppercase mb-4">
            Process
          </span>
          <h2 className="text-4xl lg:text-5xl font-black mb-4" style={{ color: "var(--fg)" }}>
            {t.howItWorks.title}
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "var(--fg-2)" }}>
            {t.howItWorks.subtitle}
          </p>
        </motion.div>

        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-[2.6rem] left-[12.5%] right-[12.5%] h-px
            bg-gradient-to-r from-transparent via-gold-500/25 light:via-gold-400/40 to-transparent" />

          {t.howItWorks.steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.14, duration: 0.6 }}
                className="relative flex flex-col items-center text-center group"
              >
                <div className="relative mb-6 z-10">
                  <div className="w-[4.5rem] h-[4.5rem] rounded-full border-2 border-gold-500/25 light:border-gold-300
                    flex flex-col items-center justify-center bg-white/3 light:bg-white light:shadow-md
                    group-hover:border-gold-500 group-hover:shadow-lg group-hover:shadow-gold-500/20
                    transition-all duration-300" style={{ background: "var(--bg-card)" }}>
                    <Icon size={22} className="text-gold-500 mb-0.5" strokeWidth={1.5} />
                    <span className="text-[10px] font-black text-gold-500/70">{step.num}</span>
                  </div>
                  <div className="absolute inset-0 rounded-full border border-gold-500/20
                    opacity-0 group-hover:opacity-100 group-hover:scale-[1.35] transition-all duration-500" />
                </div>

                <h3 className="font-bold text-base mb-2 group-hover:text-gold-500 transition-colors"
                  style={{ color: "var(--fg)" }}>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--fg-2)" }}>{step.desc}</p>

                {i < t.howItWorks.steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-[1.4rem] -right-3 w-6 h-6
                    items-center justify-center z-20" style={{ color: "var(--fg-3)" }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8"
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

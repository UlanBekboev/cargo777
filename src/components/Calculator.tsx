"use client";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "@/lib/LangContext";

// ── Rate table ────────────────────────────────────────────────────
type DeliveryType = "air" | "train" | "auto" | "sea";

interface Rate {
  price: number;   // USD per kg
  days:  string;   // delivery time
}

const RATES: Record<string, Partial<Record<DeliveryType, Rate>>> = {
  china:  {
    air:   { price: 8,  days: "7–14 дн." },
    train: { price: 3,  days: "20–30 дн." },
    auto:  { price: 4,  days: "18–25 дн." },
    sea:   { price: 2,  days: "35–45 дн." },
  },
  turkey: {
    air:   { price: 12, days: "10–15 дн." },
    auto:  { price: 7,  days: "25–35 дн." },
  },
  usa: {
    air:   { price: 20, days: "14–21 дн." },
  },
  europe: {
    air:   { price: 15, days: "12–18 дн." },
    auto:  { price: 8,  days: "25–35 дн." },
  },
};

const KGS_RATE = 90; // approximate USD → KGS

export default function Calculator() {
  const { t } = useLang();
  const c = t.calc;

  const [route,  setRoute]  = useState<string>("china");
  const [type,   setType]   = useState<DeliveryType>("air");
  const [weight, setWeight] = useState<string>("");

  const availableTypes = Object.keys(RATES[route]) as DeliveryType[];

  // Reset delivery type when route changes if not available
  const handleRoute = (r: string) => {
    setRoute(r);
    const types = Object.keys(RATES[r]) as DeliveryType[];
    if (!types.includes(type)) setType(types[0]);
  };

  const result = useMemo(() => {
    const w = parseFloat(weight);
    if (!w || w <= 0) return null;
    const rate = RATES[route][type];
    if (!rate) return null;
    const usd = Math.round(w * rate.price * 10) / 10;
    const kgs = Math.round(usd * KGS_RATE);
    return { usd, kgs, days: rate.days, perKg: rate.price };
  }, [route, type, weight]);

  const routes = [
    { key: "china",  label: c.routes.china  },
    { key: "turkey", label: c.routes.turkey },
    { key: "usa",    label: c.routes.usa    },
    { key: "europe", label: c.routes.europe },
  ];

  const typeLabels: Record<DeliveryType, string> = {
    air:   c.types.air,
    train: c.types.train,
    auto:  c.types.auto,
    sea:   c.types.sea,
  };

  return (
    <section id="calculator" className="py-24 relative" style={{ background: "var(--bg)" }}>
      {/* Background accent */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full
          bg-gradient-to-br from-amber-500/5 to-blue-500/5 blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto px-4 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold
            bg-amber-500/10 text-amber-500 border border-amber-500/20 mb-4">
            💰 {c.title}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black mb-3" style={{ color: "var(--fg)" }}>
            {c.title}
          </h2>
          <p className="text-gray-400">{c.subtitle}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-3xl border p-6 sm:p-8 backdrop-blur-sm"
          style={{ background: "var(--card)", borderColor: "var(--border)" }}
        >
          <div className="grid sm:grid-cols-2 gap-8">
            {/* Left: inputs */}
            <div className="flex flex-col gap-6">

              {/* Route */}
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  {c.from}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {routes.map(r => (
                    <button key={r.key} onClick={() => handleRoute(r.key)}
                      className={`py-3 px-4 rounded-2xl text-sm font-semibold transition-all border ${
                        route === r.key
                          ? "bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-500/25"
                          : "border-gray-200/10 text-gray-400 hover:border-amber-500/30 hover:text-amber-400"
                      }`}>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery type */}
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  {c.type}
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableTypes.map(tp => (
                    <button key={tp} onClick={() => setType(tp)}
                      className={`py-2.5 px-4 rounded-2xl text-sm font-semibold transition-all border ${
                        type === tp
                          ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/25"
                          : "border-gray-200/10 text-gray-400 hover:border-blue-500/30 hover:text-blue-400"
                      }`}>
                      {typeLabels[tp]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weight */}
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  {c.weight}
                </p>
                <div className="relative">
                  <input
                    type="number" min="0.1" step="0.1"
                    placeholder={c.weightPlaceholder}
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-2xl border text-sm transition-all
                      focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/50
                      bg-white/5 border-gray-200/10 text-gray-100 placeholder-gray-500"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">
                    кг
                  </span>
                </div>
              </div>
            </div>

            {/* Right: result */}
            <div className="flex flex-col">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {c.result}
              </p>

              <AnimatePresence mode="wait">
                {result ? (
                  <motion.div key="result"
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex-1 rounded-2xl p-6 flex flex-col gap-4
                      bg-gradient-to-br from-amber-500/10 to-blue-500/5
                      border border-amber-500/20"
                  >
                    {/* Main price */}
                    <div>
                      <motion.p
                        key={result.usd}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl font-black text-amber-400"
                      >
                        ${result.usd}
                      </motion.p>
                      <p className="text-gray-400 text-sm mt-1">
                        ≈ <span className="text-gray-200 font-semibold">
                          {result.kgs.toLocaleString("ru-RU")} {c.kgs}
                        </span>
                      </p>
                    </div>

                    {/* Details */}
                    <div className="flex flex-col gap-2 pt-4 border-t border-white/10">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">{c.perKg}</span>
                        <span className="text-sm font-bold text-gray-300">${result.perKg}/кг</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">{c.days}</span>
                        <span className="text-sm font-bold text-blue-400">{result.days}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">Вес</span>
                        <span className="text-sm font-bold text-gray-300">{weight} кг</span>
                      </div>
                    </div>

                    {/* CTA */}
                    <a href="#order"
                      className="mt-auto block w-full py-3 text-center rounded-2xl font-bold text-sm
                        bg-gradient-to-r from-amber-500 to-amber-600 text-white
                        hover:from-amber-400 hover:to-amber-500 transition-all
                        shadow-lg shadow-amber-500/25">
                      {c.order} →
                    </a>
                  </motion.div>
                ) : (
                  <motion.div key="empty"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex-1 rounded-2xl border border-dashed border-gray-700
                      flex flex-col items-center justify-center gap-3 p-8 text-center"
                  >
                    <div className="text-5xl">⚖️</div>
                    <p className="text-sm text-gray-500">{c.weightPlaceholder}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Disclaimer */}
              <p className="text-xs text-gray-600 mt-4 leading-relaxed">{c.disclaimer}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

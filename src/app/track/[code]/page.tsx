"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, Warehouse, Plane, MapPin, CheckCircle2,
  PlaneTakeoff, Search, ArrowLeft, Package, AlertCircle,
} from "lucide-react";
import { api, PublicPackage } from "@/lib/api";

// ── Status config ─────────────────────────────────────────────────
const STEPS = ["pending", "in_china", "in_transit", "in_bishkek", "delivered"] as const;
type StepKey = typeof STEPS[number];

const STEP_ICON: Record<StepKey, React.ElementType> = {
  pending:    Clock,
  in_china:   Warehouse,
  in_transit: Plane,
  in_bishkek: MapPin,
  delivered:  CheckCircle2,
};

const COLOR: Record<string, { dot: string; ring: string; badge: string; text: string; line: string }> = {
  gray:   { dot: "bg-gray-400",   ring: "ring-gray-200",   badge: "bg-gray-100 text-gray-600",    text: "text-gray-600",   line: "from-gray-300" },
  blue:   { dot: "bg-blue-500",   ring: "ring-blue-200",   badge: "bg-blue-100 text-blue-700",    text: "text-blue-600",   line: "from-blue-400" },
  yellow: { dot: "bg-amber-500",  ring: "ring-amber-200",  badge: "bg-amber-100 text-amber-700",  text: "text-amber-600",  line: "from-amber-400" },
  purple: { dot: "bg-purple-500", ring: "ring-purple-200", badge: "bg-purple-100 text-purple-700",text: "text-purple-600", line: "from-purple-400" },
  green:  { dot: "bg-green-500",  ring: "ring-green-200",  badge: "bg-green-100 text-green-700",  text: "text-green-600",  line: "from-green-400" },
};

const STEP_LABEL: Record<StepKey, { ru: string; sub: string }> = {
  pending:    { ru: "Ожидает",      sub: "Посылка зарегистрирована" },
  in_china:   { ru: "На складе",    sub: "Находится на складе в Китае" },
  in_transit: { ru: "В пути",       sub: "Посылка едет в Бишкек" },
  in_bishkek: { ru: "В Бишкеке",   sub: "Прибыла на склад в Бишкеке" },
  delivered:  { ru: "Выдана",       sub: "Посылка получена" },
};

// ── Search input on top ───────────────────────────────────────────
function SearchBar({ defaultCode }: { defaultCode: string }) {
  const router  = useRouter();
  const [code, setCode] = useState(defaultCode);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const v = code.trim().toUpperCase();
    if (v) router.push(`/track/${v}`);
  };

  return (
    <form onSubmit={go} className="flex gap-2">
      <div className="relative flex-1">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="KG-ABC-12345"
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm
            font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400
            text-gray-900 placeholder-gray-400 transition-all"
        />
      </div>
      <button type="submit"
        className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl
          transition-all shadow-lg shadow-blue-500/20 text-sm">
        Найти
      </button>
    </form>
  );
}

// ── Timeline ──────────────────────────────────────────────────────
function Timeline({ pkg }: { pkg: PublicPackage }) {
  const currentIdx = STEPS.indexOf(pkg.status as StepKey);
  const color      = COLOR[pkg.statusLabel.color] ?? COLOR.gray;

  return (
    <div>
      {/* Status badge */}
      <div className="flex items-center gap-3 mb-8">
        <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${color.badge}`}>
          {pkg.statusLabel.ru}
        </span>
        {pkg.status === "delivered" && (
          <span className="text-green-500 text-sm font-semibold">✓ Доставлено</span>
        )}
      </div>

      {/* Steps */}
      <div className="relative">
        {/* BG line */}
        <div className="absolute top-6 left-6 right-6 h-0.5 bg-gray-100 hidden sm:block" />
        {/* Progress line */}
        <motion.div
          className={`absolute top-6 left-6 h-0.5 bg-gradient-to-r ${color.line} to-transparent hidden sm:block`}
          initial={{ width: 0 }}
          animate={{ width: currentIdx <= 0 ? "0%" : `${(currentIdx / (STEPS.length - 1)) * 100}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        />

        <div className="relative flex flex-col sm:flex-row justify-between gap-6 sm:gap-0">
          {STEPS.map((key, idx) => {
            const done    = idx < currentIdx;
            const current = idx === currentIdx;
            const Icon    = STEP_ICON[key];
            const c       = COLOR[
              done || current
                ? (pkg.statusLabel.color === "gray" && idx === 0 ? "gray"
                   : idx === 0 ? "gray"
                   : idx === 1 ? "blue"
                   : idx === 2 ? "yellow"
                   : idx === 3 ? "purple"
                   : "green")
                : "gray"
            ];
            const activeDot = idx === 1 ? COLOR.blue : idx === 2 ? COLOR.yellow : idx === 3 ? COLOR.purple : idx === 4 ? COLOR.green : COLOR.gray;

            return (
              <div key={key}
                className="flex sm:flex-col items-center sm:items-center gap-4 sm:gap-2 sm:w-1/5">
                {/* Circle */}
                <motion.div
                  animate={current ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  className={`w-12 h-12 rounded-full flex items-center justify-center z-10 ring-4 flex-shrink-0
                    transition-all duration-500
                    ${done || current
                      ? `${(done ? activeDot : color).dot} ${(done ? activeDot : color).ring} ${current ? "shadow-lg" : ""}`
                      : "bg-gray-100 ring-gray-100"}`}
                >
                  <Icon size={18} className={done || current ? "text-white" : "text-gray-300"} strokeWidth={2.5} />
                </motion.div>

                {/* Labels */}
                <div className="sm:text-center">
                  <p className={`text-sm font-bold ${done || current ? "text-gray-900" : "text-gray-300"}`}>
                    {STEP_LABEL[key].ru}
                  </p>
                  {current && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                      className={`text-xs mt-0.5 ${color.text} sm:hidden lg:block`}>
                      {STEP_LABEL[key].sub}
                    </motion.p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Current step description (mobile) */}
      {currentIdx >= 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className={`mt-8 rounded-2xl px-5 py-4 border ${
            pkg.statusLabel.color === "green" ? "bg-green-50 border-green-100" :
            pkg.statusLabel.color === "purple" ? "bg-purple-50 border-purple-100" :
            pkg.statusLabel.color === "yellow" ? "bg-amber-50 border-amber-100" :
            pkg.statusLabel.color === "blue" ? "bg-blue-50 border-blue-100" :
            "bg-gray-50 border-gray-100"
          }`}>
          <p className={`text-sm font-semibold ${color.text}`}>
            {STEP_LABEL[STEPS[currentIdx]].sub}
          </p>
        </motion.div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────
export default function TrackPage() {
  const params = useParams();
  const code   = (params.code as string ?? "").toUpperCase();
  const router = useRouter();

  const [pkg,     setPkg]     = useState<PublicPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    if (!code) return;
    setLoading(true); setError(""); setPkg(null);
    api.packages.track(code)
      .then(setPkg)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-4">
          <button onClick={() => router.push("/")}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors">
            <ArrowLeft size={16} /> На главную
          </button>
          <div className="flex items-center gap-2 ml-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl
              flex items-center justify-center shadow shadow-blue-500/30">
              <PlaneTakeoff size={14} className="text-white" />
            </div>
            <span className="font-black text-gray-900 text-sm">КАРГО 777</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center">
          <h1 className="text-3xl font-black text-gray-900 mb-2">Отслеживание посылки</h1>
          <p className="text-gray-500 text-sm">Введите трек-код для проверки статуса доставки</p>
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="mb-8">
          <SearchBar defaultCode={code} />
        </motion.div>

        {/* Result */}
        <AnimatePresence mode="wait">

          {/* Loading */}
          {loading && code && (
            <motion.div key="loading"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
              <div className="w-10 h-10 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400 text-sm">Поиск посылки...</p>
            </motion.div>
          )}

          {/* Error */}
          {error && !loading && (
            <motion.div key="error"
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl p-10 text-center shadow-sm border border-red-100">
              <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={26} className="text-red-400" />
              </div>
              <p className="text-gray-800 font-bold mb-1">Посылка не найдена</p>
              <p className="text-gray-400 text-sm">
                Трек-код <span className="font-mono font-semibold">{code}</span> не существует.<br/>
                Проверьте правильность кода.
              </p>
            </motion.div>
          )}

          {/* Package found */}
          {pkg && !loading && (
            <motion.div key="result"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

              {/* Package header */}
              <div className="px-6 py-5 border-b border-gray-50 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Package size={20} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="font-mono font-black text-gray-900 text-lg tracking-wide">{pkg.trackCode}</p>
                    {pkg.itemName && (
                      <p className="text-sm text-gray-500 mt-0.5">{pkg.itemName}</p>
                    )}
                  </div>
                </div>
                <div className="text-right text-xs text-gray-400 flex-shrink-0">
                  <p>Получатель</p>
                  <p className="font-semibold text-gray-600 mt-0.5">{pkg.ownerName}</p>
                </div>
              </div>

              {/* Timeline */}
              <div className="px-6 py-8">
                <Timeline pkg={pkg} />
              </div>

              {/* Footer */}
              <div className="px-6 pb-5 flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-4">
                <span>
                  Добавлена: {new Date(pkg.createdAt).toLocaleDateString("ru-RU", {
                    day: "2-digit", month: "long", year: "numeric"
                  })}
                </span>
                <a href="/auth"
                  className="text-blue-500 hover:underline font-semibold">
                  Войти в кабинет →
                </a>
              </div>
            </motion.div>
          )}

          {/* Empty state (no code yet) */}
          {!code && !loading && (
            <motion.div key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search size={28} className="text-blue-300" />
              </div>
              <p className="text-gray-500 text-sm">Введите трек-код выше для поиска</p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

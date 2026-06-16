"use client";
import { motion } from "framer-motion";
import { Package } from "@/lib/api";
import { useLang } from "@/lib/LangContext";
import { Clock, Warehouse, Plane, MapPin, CheckCircle2 } from "lucide-react";

const STEP_KEYS = ["pending", "in_china", "in_transit", "in_bishkek", "delivered"] as const;
type StepKey = (typeof STEP_KEYS)[number];

const STEP_STYLE: Record<StepKey, { color: string; ring: string; text: string }> = {
  pending:    { color: "bg-gray-400",   ring: "ring-gray-300",   text: "text-gray-600"   },
  in_china:   { color: "bg-blue-500",   ring: "ring-blue-200",   text: "text-blue-600"   },
  in_transit: { color: "bg-amber-500",  ring: "ring-amber-200",  text: "text-amber-600"  },
  in_bishkek: { color: "bg-purple-500", ring: "ring-purple-200", text: "text-purple-600" },
  delivered:  { color: "bg-green-500",  ring: "ring-green-200",  text: "text-green-600"  },
};

const STEP_ICON: Record<StepKey, React.ElementType> = {
  pending:    Clock,
  in_china:   Warehouse,
  in_transit: Plane,
  in_bishkek: MapPin,
  delivered:  CheckCircle2,
};

export function TrackingTimeline({ pkg }: { pkg: Package }) {
  const { t } = useLang();
  const steps = t.dashboard.trackSteps;
  const statusLabels = t.dashboard.statuses;

  const currentIdx = STEP_KEYS.indexOf(pkg.status as StepKey);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="font-mono font-bold text-gray-900 text-sm">{pkg.trackCode}</p>
          {pkg.itemName && <p className="text-xs text-gray-500 mt-0.5">{pkg.itemName}</p>}
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
          currentIdx >= 0
            ? `${STEP_STYLE[STEP_KEYS[currentIdx]].color.replace("-500", "-100").replace("-400","-100")} ${STEP_STYLE[STEP_KEYS[currentIdx]].text}`
            : "bg-gray-100 text-gray-500"
        }`}>
          {statusLabels[pkg.status as StepKey] ?? pkg.status}
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Background line */}
        <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-100" />
        {/* Progress line */}
        <motion.div
          className="absolute top-5 left-5 h-0.5 bg-gradient-to-r from-blue-500 via-amber-400 to-purple-500"
          initial={{ width: 0 }}
          animate={{ width: currentIdx <= 0 ? "0%" : `${(currentIdx / (STEP_KEYS.length - 1)) * 100}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />

        {/* Steps */}
        <div className="relative flex justify-between">
          {STEP_KEYS.map((key, idx) => {
            const done    = idx < currentIdx;
            const current = idx === currentIdx;
            const future  = idx > currentIdx;
            const style   = STEP_STYLE[key];
            const Icon    = STEP_ICON[key];
            const step    = steps[key];

            return (
              <div key={key} className="flex flex-col items-center gap-2" style={{ width: "20%" }}>
                <motion.div
                  animate={current ? { scale: [1, 1.12, 1] } : {}}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ring-4 transition-all
                    ${done || current ? `${style.color} ${style.ring} ${current ? "shadow-lg" : ""}` : "bg-gray-100 ring-gray-100"}`}
                >
                  <Icon size={17} className={done || current ? "text-white" : "text-gray-300"} strokeWidth={2.5} />
                </motion.div>

                <div className="text-center">
                  <p className={`text-xs font-bold leading-tight ${done || current ? "text-gray-900" : "text-gray-300"}`}>
                    {step.label}
                  </p>
                  {current && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className={`text-xs mt-0.5 ${style.text} hidden sm:block`}>
                      {step.sub}
                    </motion.p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-4 text-right">
        {new Date(pkg.createdAt).toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" })}
      </p>
    </div>
  );
}

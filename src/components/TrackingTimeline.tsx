"use client";
import { motion } from "framer-motion";
import { Package } from "@/lib/api";
import {
  Clock, Warehouse, Plane, MapPin, CheckCircle2,
} from "lucide-react";

const STEPS = [
  {
    key: "pending",
    label: "Ожидает",
    sub: "Посылка зарегистрирована",
    Icon: Clock,
    color: "bg-gray-400",
    ring: "ring-gray-300",
    text: "text-gray-600",
  },
  {
    key: "in_china",
    label: "Склад в Китае",
    sub: "Принята на склад в КНР",
    Icon: Warehouse,
    color: "bg-blue-500",
    ring: "ring-blue-200",
    text: "text-blue-600",
  },
  {
    key: "in_transit",
    label: "В пути",
    sub: "Отправлена в Кыргызстан",
    Icon: Plane,
    color: "bg-amber-500",
    ring: "ring-amber-200",
    text: "text-amber-600",
  },
  {
    key: "in_bishkek",
    label: "Прибыл в Бишкек",
    sub: "На складе в Бишкеке",
    Icon: MapPin,
    color: "bg-purple-500",
    ring: "ring-purple-200",
    text: "text-purple-600",
  },
  {
    key: "delivered",
    label: "Выдан",
    sub: "Посылка получена",
    Icon: CheckCircle2,
    color: "bg-green-500",
    ring: "ring-green-200",
    text: "text-green-600",
  },
] as const;

type StepKey = typeof STEPS[number]["key"];

function getStepIndex(status: string): number {
  return STEPS.findIndex(s => s.key === status);
}

export function TrackingTimeline({ pkg }: { pkg: Package }) {
  const currentIdx = getStepIndex(pkg.status);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="font-mono font-bold text-gray-900 text-sm">{pkg.trackCode}</p>
          {pkg.itemName && (
            <p className="text-xs text-gray-500 mt-0.5">{pkg.itemName}</p>
          )}
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
            currentIdx === -1
              ? "bg-gray-100 text-gray-500"
              : `${STEPS[currentIdx].color.replace("bg-", "bg-").replace("-500", "-100")} ${STEPS[currentIdx].text}`
          }`}
        >
          {currentIdx >= 0 ? STEPS[currentIdx].label : pkg.status}
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Connecting line */}
        <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-100" />
        {/* Filled progress line */}
        <motion.div
          className="absolute top-5 left-5 h-0.5 bg-gradient-to-r from-blue-500 via-amber-400 to-purple-500"
          initial={{ width: 0 }}
          animate={{
            width: currentIdx <= 0
              ? "0%"
              : `${(currentIdx / (STEPS.length - 1)) * 100}%`,
          }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />

        {/* Steps */}
        <div className="relative flex justify-between">
          {STEPS.map((step, idx) => {
            const done    = idx < currentIdx;
            const current = idx === currentIdx;
            const future  = idx > currentIdx;
            const { Icon } = step;

            return (
              <div key={step.key} className="flex flex-col items-center gap-2" style={{ width: "20%" }}>
                {/* Circle */}
                <motion.div
                  initial={false}
                  animate={current ? { scale: [1, 1.12, 1] } : {}}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ring-4
                    ${done    ? `${step.color} ${step.ring}` : ""}
                    ${current ? `${step.color} ${step.ring} shadow-lg` : ""}
                    ${future  ? "bg-gray-100 ring-gray-100" : ""}
                  `}
                >
                  <Icon
                    size={17}
                    className={done || current ? "text-white" : "text-gray-300"}
                    strokeWidth={2.5}
                  />
                </motion.div>

                {/* Label */}
                <div className="text-center">
                  <p className={`text-xs font-bold leading-tight ${
                    done || current ? "text-gray-900" : "text-gray-300"
                  }`}>
                    {step.label}
                  </p>
                  {current && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`text-xs mt-0.5 ${step.text} hidden sm:block`}
                    >
                      {step.sub}
                    </motion.p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Date */}
      <p className="text-xs text-gray-400 mt-4 text-right">
        Обновлено: {new Date(pkg.createdAt).toLocaleDateString("ru-RU", {
          day: "2-digit", month: "long", year: "numeric",
        })}
      </p>
    </div>
  );
}

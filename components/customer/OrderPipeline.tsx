"use client";

import { motion } from "framer-motion";
import { Check, Circle } from "lucide-react";
import { ORDER_STATUSES, CUSTOMER_STATUS_COPY, type OrderStatus } from "@/lib/orderStatus";

const RADIUS = 78;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * The "plate" — a radial progress ring that fills in as the order moves
 * through the kitchen, standing in for a plate being completed course by
 * course. Paired underneath with a readable stage list for anyone who
 * wants the detail.
 */
export function OrderPipeline({
  status,
  orderNumber,
  estimatedMinutes,
}: {
  status: OrderStatus;
  orderNumber: string;
  estimatedMinutes?: number;
}) {
  const activeIndex = ORDER_STATUSES.indexOf(status);
  const progress = activeIndex / (ORDER_STATUSES.length - 1);
  const copy = CUSTOMER_STATUS_COPY[status];

  return (
    <div className="flex flex-col items-center px-6 pt-6">
      <div className="relative h-48 w-48">
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
          <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="#EFE9E0" strokeWidth="10" />
          <motion.circle
            cx="90"
            cy="90"
            r={RADIUS}
            fill="none"
            stroke="#E2A33B"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - progress) }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <motion.span
            key={copy.emoji}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl"
          >
            {copy.emoji}
          </motion.span>
          <span className="font-mono text-[11px] text-ink-300 mt-2 tracking-wide">
            ORDER {orderNumber}
          </span>
        </div>
      </div>

      <motion.div
        key={status}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="text-center mt-4"
      >
        <h2 className="font-display text-2xl text-ink-800">{copy.title}</h2>
        <p className="text-ink-400 text-sm mt-1 max-w-xs mx-auto">{copy.body}</p>
        {estimatedMinutes && status !== "completed" && status !== "served" ? (
          <p className="text-xs text-saffron-700 font-medium mt-2">
            ~{estimatedMinutes} min estimated
          </p>
        ) : null}
      </motion.div>

      <div className="w-full max-w-xs mt-8 flex flex-col gap-0">
        {ORDER_STATUSES.map((s, i) => {
          const isDone = i < activeIndex;
          const isActive = i === activeIndex;
          const stageCopy = CUSTOMER_STATUS_COPY[s];
          return (
            <div key={s} className="flex gap-3">
              <div className="flex flex-col items-center">
                <motion.div
                  animate={isActive ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={isActive ? { duration: 1.6, repeat: Infinity } : {}}
                  className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${
                    isDone
                      ? "bg-sage-500 text-white"
                      : isActive
                      ? "bg-saffron-500 text-ink-800"
                      : "bg-clay-100 text-ink-300"
                  }`}
                >
                  {isDone ? <Check size={13} /> : <Circle size={8} fill="currentColor" />}
                </motion.div>
                {i < ORDER_STATUSES.length - 1 && (
                  <div className={`w-px flex-1 min-h-[18px] ${isDone ? "bg-sage-500" : "bg-clay-100"}`} />
                )}
              </div>
              <div className="pb-4 -mt-0.5">
                <p
                  className={`text-sm font-medium ${
                    isActive ? "text-ink-800" : isDone ? "text-ink-500" : "text-ink-300"
                  }`}
                >
                  {stageCopy.title}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

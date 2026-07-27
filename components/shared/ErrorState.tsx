"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RotateCw } from "lucide-react";

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this. Please try again.",
  onRetry,
  actionLabel,
  onAction,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center text-center py-16 px-6"
    >
      <div className="h-14 w-14 rounded-full bg-burgundy-50 flex items-center justify-center text-burgundy-500 mb-4">
        <AlertTriangle size={24} />
      </div>
      <h3 className="font-display text-xl text-ink-800">{title}</h3>
      <p className="text-ink-400 text-sm mt-1 max-w-xs">{message}</p>
      <div className="mt-5 flex flex-col gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center justify-center gap-2 bg-ink-800 text-cream text-sm font-medium rounded-full px-5 py-2.5"
          >
            <RotateCw size={14} /> Try again
          </button>
        )}
        {onAction && actionLabel && (
          <button
            onClick={onAction}
            className="flex items-center justify-center rounded-full border border-clay-200 bg-white text-ink-800 text-sm font-medium px-5 py-2.5"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </motion.div>
  );
}

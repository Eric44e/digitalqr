"use client";

import { AnimatePresence, motion } from "framer-motion";

export type Toast = { id: string; title: string; body: string };

export function ToastStack({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="bg-ink-800 text-cream rounded-xl2 shadow-lifted px-4 py-3 border border-ink-600"
          >
            <p className="text-sm font-semibold">{t.title}</p>
            <p className="text-xs text-ink-200 mt-0.5">{t.body}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

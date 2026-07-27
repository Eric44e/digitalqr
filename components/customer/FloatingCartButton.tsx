"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "./CartContext";

export function FloatingCartButton({ onOpen }: { onOpen: () => void }) {
  const { count, subtotal } = useCart();

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.button
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpen}
          className="fixed bottom-5 left-4 right-4 z-30 mx-auto max-w-md flex items-center justify-between bg-ink-800 text-cream rounded-full px-5 py-4 shadow-lifted"
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingBag size={20} />
              <motion.span
                key={count}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 bg-saffron-500 text-ink-800 text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center"
              >
                {count}
              </motion.span>
            </div>
            <span className="text-sm font-medium">View your order</span>
          </div>
          <span className="font-mono text-sm">{formatCurrency(subtotal)}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

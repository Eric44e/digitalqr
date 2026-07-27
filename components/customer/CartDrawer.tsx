"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "./CartContext";

export function CartDrawer({
  open,
  onClose,
  onCheckout,
  serviceFeePercent,
  instructions,
  onInstructionsChange,
}: {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
  serviceFeePercent: number;
  instructions: string;
  onInstructionsChange: (v: string) => void;
}) {
  const { lines, subtotal, setQuantity, remove } = useCart();
  const serviceFee = Math.round(subtotal * (serviceFeePercent / 100) * 100) / 100;
  const total = subtotal + serviceFee;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-900/50 z-40"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-cream rounded-t-xl3 max-h-[85vh] flex flex-col shadow-lifted mx-auto max-w-md"
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <h2 className="font-display text-2xl text-ink-800">Your Order</h2>
              <button
                onClick={onClose}
                className="h-8 w-8 flex items-center justify-center rounded-full bg-clay-100 text-ink-600"
                aria-label="Close cart"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              {lines.length === 0 ? (
                <div className="py-12 text-center text-ink-400">
                  <p className="font-display text-lg text-ink-600">Your order is empty</p>
                  <p className="text-sm mt-1">Add a few dishes to get started.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 pb-2">
                  {lines.map((line) => (
                    <motion.div
                      layout
                      key={line.menuItemId}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      className="flex items-center justify-between gap-3 bg-white rounded-xl2 border border-clay-100 p-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink-800 text-sm truncate">{line.name}</p>
                        <p className="font-mono text-xs text-ink-400 mt-0.5">
                          {formatCurrency(line.price)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 bg-clay-100 rounded-full px-1 py-1">
                          <button
                            onClick={() => setQuantity(line.menuItemId, line.quantity - 1)}
                            className="h-6 w-6 flex items-center justify-center rounded-full bg-white text-ink-700"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-xs font-mono w-4 text-center">{line.quantity}</span>
                          <button
                            onClick={() => setQuantity(line.menuItemId, line.quantity + 1)}
                            className="h-6 w-6 flex items-center justify-center rounded-full bg-white text-ink-700"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          onClick={() => remove(line.menuItemId)}
                          className="text-ink-300 hover:text-burgundy-500 transition-colors"
                          aria-label={`Remove ${line.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}

                  <textarea
                    value={instructions}
                    onChange={(e) => onInstructionsChange(e.target.value)}
                    placeholder="Any special requests? (allergies, no onions, extra spicy…)"
                    rows={2}
                    className="mt-1 w-full text-sm bg-white border border-clay-100 rounded-xl2 p-3 outline-none focus:ring-2 focus:ring-saffron-500/40 resize-none placeholder:text-ink-300"
                  />
                </div>
              )}
            </div>

            {lines.length > 0 && (
              <div className="px-5 pt-3 pb-6 border-t border-clay-100 bg-cream">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-ink-500">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-ink-500">
                    <span>Service fee ({serviceFeePercent}%)</span>
                    <span className="font-mono">{formatCurrency(serviceFee)}</span>
                  </div>
                  <div className="flex justify-between text-ink-800 font-semibold text-base pt-1.5 border-t border-clay-100 mt-1.5">
                    <span>Total</span>
                    <span className="font-mono">{formatCurrency(total)}</span>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={onCheckout}
                  className="w-full mt-4 bg-saffron-500 text-ink-800 font-semibold rounded-full py-4 shadow-soft"
                >
                  Place order — {formatCurrency(total)}
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, Smartphone, Banknote, Check, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type Method = "card" | "mobile_money" | "cash";
type Phase = "choose" | "processing" | "success" | "error";

const METHODS: { id: Method; label: string; icon: React.ReactNode }[] = [
  { id: "card", label: "Card", icon: <CreditCard size={18} /> },
  { id: "mobile_money", label: "Mobile Money", icon: <Smartphone size={18} /> },
  { id: "cash", label: "Pay at table", icon: <Banknote size={18} /> },
];

export function PaymentSheet({
  total,
  onPay,
  onDone,
}: {
  total: number;
  onPay: (method: Method) => Promise<boolean>;
  onDone: () => void;
}) {
  const [method, setMethod] = useState<Method>("card");
  const [phase, setPhase] = useState<Phase>("choose");

  const handlePay = async () => {
    setPhase("processing");
    const ok = await onPay(method);
    setPhase(ok ? "success" : "error");
  };

  return (
    <div className="px-6 pt-4 pb-8 flex flex-col items-center text-center">
      <AnimatePresence mode="wait">
        {phase === "choose" && (
          <motion.div key="choose" exit={{ opacity: 0 }} className="w-full max-w-xs">
            <p className="text-ink-400 text-sm">Your total</p>
            <p className="font-display text-4xl text-ink-800 mt-1">{formatCurrency(total)}</p>
            <p className="text-ink-400 text-sm mt-1">Choose your payment method</p>

            <div className="flex flex-col gap-2 mt-5">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex items-center gap-3 rounded-xl2 border px-4 py-3.5 text-left transition-colors ${
                    method === m.id
                      ? "border-saffron-500 bg-saffron-50"
                      : "border-clay-100 bg-white"
                  }`}
                >
                  <span className={method === m.id ? "text-saffron-700" : "text-ink-400"}>{m.icon}</span>
                  <span className="text-sm font-medium text-ink-800">{m.label}</span>
                </button>
              ))}
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handlePay}
              className="w-full mt-6 bg-ink-800 text-cream font-semibold rounded-full py-4"
            >
              Pay {formatCurrency(total)}
            </motion.button>
          </motion.div>
        )}

        {phase === "processing" && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center py-16"
          >
            <Loader2 className="animate-spin text-saffron-500" size={40} />
            <p className="font-display text-xl text-ink-800 mt-4">Payment processing…</p>
            <p className="text-ink-400 text-sm mt-1">Just a moment while we confirm this.</p>
          </motion.div>
        )}

        {phase === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center py-10"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="h-16 w-16 rounded-full bg-sage-500 text-white flex items-center justify-center"
            >
              <Check size={28} />
            </motion.div>
            <h3 className="font-display text-2xl text-ink-800 mt-4">Payment successful ✓</h3>
            <p className="text-ink-400 text-sm mt-1">Thank you! Your order is confirmed.</p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onDone}
              className="mt-6 bg-saffron-500 text-ink-800 font-semibold rounded-full px-8 py-3"
            >
              Done
            </motion.button>
          </motion.div>
        )}

        {phase === "error" && (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-10">
            <h3 className="font-display text-xl text-burgundy-500">That payment didn&apos;t go through</h3>
            <p className="text-ink-400 text-sm mt-1">Please try again, or ask a server for help.</p>
            <button
              onClick={() => setPhase("choose")}
              className="mt-5 bg-ink-800 text-cream font-medium rounded-full px-6 py-3"
            >
              Try again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

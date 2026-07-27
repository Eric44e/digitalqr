"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Clock, ChevronRight, Banknote, CheckCircle2 } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { nextStatus, STAFF_STATUS_LABEL, type OrderStatus } from "@/lib/orderStatus";

export type DashboardOrder = {
  _id: string;
  orderNumber: string;
  tableNumber: string;
  items: { name: string; quantity: number; notes?: string }[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: "unpaid" | "processing" | "paid" | "failed";
  specialInstructions?: string;
  createdAt: string;
};

function useElapsed(createdAt: string) {
  const [label, setLabel] = useState("just now");
  useEffect(() => {
    const tick = () => {
      const mins = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
      setLabel(mins <= 0 ? "just now" : mins === 1 ? "1 min ago" : `${mins} min ago`);
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [createdAt]);
  return label;
}

export function OrderCard({
  order,
  onAdvance,
  isNew,
}: {
  order: DashboardOrder;
  onAdvance: (id: string, status: OrderStatus) => void;
  isNew?: boolean;
}) {
  const elapsed = useElapsed(order.createdAt);
  const upcoming = nextStatus(order.status);
  const isLate = Date.now() - new Date(order.createdAt).getTime() > 18 * 60000 && order.status !== "completed";

  return (
    <motion.div
      layout
      layoutId={order._id}
      initial={isNew ? { opacity: 0, scale: 0.92, y: -8 } : { opacity: 0, y: 8 }}
      animate={isNew ? { opacity: 1, scale: 1, y: 0 } : { opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={cn(
        "bg-white rounded-xl2 border p-4 shadow-soft flex flex-col gap-2.5",
        isLate ? "border-burgundy-300" : "border-clay-100"
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-xs text-ink-300">{order.orderNumber}</p>
          <p className="font-display text-lg text-ink-800 -mt-0.5">Table {order.tableNumber}</p>
        </div>
        <div className={cn("flex items-center gap-1 text-xs font-medium", isLate ? "text-burgundy-500" : "text-ink-400")}>
          <Clock size={13} /> {elapsed}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between text-sm text-ink-600">
            <span>
              {item.quantity} × {item.name}
            </span>
          </div>
        ))}
      </div>

      {order.specialInstructions && (
        <p className="text-xs text-burgundy-700 bg-burgundy-50 rounded-lg px-2.5 py-1.5">
          &ldquo;{order.specialInstructions}&rdquo;
        </p>
      )}

      <div className="flex items-center justify-between pt-1 border-t border-clay-100 mt-1">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-sm text-ink-700">{formatCurrency(order.totalAmount)}</span>
          {order.paymentStatus === "paid" ? (
            <span className="flex items-center gap-1 text-[11px] text-sage-700 bg-sage-50 px-1.5 py-0.5 rounded-full">
              <CheckCircle2 size={11} /> Paid
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[11px] text-ink-400 bg-clay-100 px-1.5 py-0.5 rounded-full">
              <Banknote size={11} /> {order.paymentStatus}
            </span>
          )}
        </div>

        {upcoming && (
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => onAdvance(order._id, upcoming)}
            className="flex items-center gap-1 bg-ink-800 text-cream text-xs font-medium px-3 py-1.5 rounded-full"
          >
            Mark {STAFF_STATUS_LABEL[upcoming]} <ChevronRight size={13} />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

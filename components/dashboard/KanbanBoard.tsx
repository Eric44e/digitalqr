"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ORDER_STATUSES, STAFF_STATUS_LABEL, type OrderStatus } from "@/lib/orderStatus";
import { OrderCard, type DashboardOrder } from "./OrderCard";

const VISIBLE_STATUSES: OrderStatus[] = ["received", "confirmed", "preparing", "ready", "served"];

export function KanbanBoard({
  orders,
  onAdvance,
  recentlyArrivedIds,
}: {
  orders: DashboardOrder[];
  onAdvance: (id: string, status: OrderStatus) => void;
  recentlyArrivedIds: Set<string>;
}) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
      {VISIBLE_STATUSES.map((status) => {
        const columnOrders = orders.filter((o) => o.status === status);
        return (
          <div key={status} className="w-72 shrink-0 flex flex-col">
            <div className="flex items-center justify-between px-1 mb-3">
              <h3 className="font-display text-lg text-ink-800">{STAFF_STATUS_LABEL[status]}</h3>
              <span className="text-xs font-mono text-ink-300 bg-clay-100 rounded-full px-2 py-0.5">
                {columnOrders.length}
              </span>
            </div>
            <div className="flex flex-col gap-3 min-h-[120px]">
              <AnimatePresence>
                {columnOrders.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border border-dashed border-clay-300 rounded-xl2 py-8 text-center text-xs text-ink-300"
                  >
                    No orders here yet
                  </motion.div>
                ) : (
                  columnOrders.map((order) => (
                    <OrderCard
                      key={order._id}
                      order={order}
                      onAdvance={onAdvance}
                      isNew={recentlyArrivedIds.has(order._id)}
                    />
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}

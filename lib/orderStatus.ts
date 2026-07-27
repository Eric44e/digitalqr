export const ORDER_STATUSES = [
  "received",
  "confirmed",
  "preparing",
  "ready",
  "served",
  "completed",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "processing", "paid", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Copy shown to the customer for each stage — warm, never robotic. */
export const CUSTOMER_STATUS_COPY: Record<
  OrderStatus,
  { title: string; body: string; emoji: string }
> = {
  received: {
    title: "We've got your order",
    body: "Thanks for ordering! We're sending it straight to the kitchen.",
    emoji: "📝",
  },
  confirmed: {
    title: "The kitchen said yes",
    body: "Your order's confirmed and queued up — it'll start cooking shortly.",
    emoji: "👋",
  },
  preparing: {
    title: "Your food is in good hands",
    body: "Our kitchen is preparing your meal with care.",
    emoji: "👨‍🍳",
  },
  ready: {
    title: "Almost there!",
    body: "Your order is ready and on its way to Table.",
    emoji: "🍽️",
  },
  served: {
    title: "Enjoy your meal",
    body: "Your food has been served. Let us know if you need anything.",
    emoji: "🎉",
  },
  completed: {
    title: "Thanks for dining with us",
    body: "We hope you enjoyed it. Come back soon!",
    emoji: "💛",
  },
};

/** Short labels for the staff-facing kanban columns. */
export const STAFF_STATUS_LABEL: Record<OrderStatus, string> = {
  received: "New",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  served: "Served",
  completed: "Completed",
};

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = ORDER_STATUSES.indexOf(status);
  return i >= 0 && i < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[i + 1] : null;
}

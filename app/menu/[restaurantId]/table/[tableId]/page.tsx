"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { CartProvider, useCart } from "@/components/customer/CartContext";
import { WelcomeHeader } from "@/components/customer/WelcomeHeader";
import { CategoryNav } from "@/components/customer/CategoryNav";
import { MenuGrid, MenuSkeleton, MenuEmptyState } from "@/components/customer/MenuGrid";
import { FloatingCartButton } from "@/components/customer/FloatingCartButton";
import { CartDrawer } from "@/components/customer/CartDrawer";
import { OrderPipeline } from "@/components/customer/OrderPipeline";
import { PaymentSheet } from "@/components/customer/PaymentSheet";
import { ErrorState } from "@/components/shared/ErrorState";
import { useTableSocket } from "@/components/shared/useSocket";
import { soundEngine } from "@/lib/sound";
import type { MenuItemDTO } from "@/components/customer/ProductCard";
import type { OrderStatus } from "@/lib/orderStatus";

type Screen = "menu" | "pipeline" | "payment";

function CustomerApp({ restaurantId, tableId }: { restaurantId: string; tableId: string }) {
  const [restaurant, setRestaurant] = useState<{ name: string; settings: { serviceFeePercent: number } } | null>(null);
  const [table, setTable] = useState<{ tableNumber: string } | null>(null);
  const [items, setItems] = useState<MenuItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [screen, setScreen] = useState<Screen>("menu");
  const [order, setOrder] = useState<any>(null);
  const [guestSession, setGuestSession] = useState<{ token: string; expiresAt: string; status: string; orderIds?: string[] } | null>(null);

  const cart = useCart();
  const { socket } = useTableSocket(restaurantId, tableId);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, restaurantRes, tableRes] = await Promise.all([
        fetch(`/api/menu/${restaurantId}`),
        fetch(`/api/restaurants/id/${restaurantId}`),
        fetch(`/api/tables/${tableId}`),
      ]);
      if (!menuRes.ok) throw new Error();
      const menuData = await menuRes.json();
      setItems(menuData.items);

      if (restaurantRes.ok) {
        const restaurantData = await restaurantRes.json();
        setRestaurant(restaurantData.restaurant);
      } else {
        setRestaurant({ name: "Our Restaurant", settings: { serviceFeePercent: 5 } });
      }

      if (tableRes.ok) {
        const tableData = await tableRes.json();
        setTable(tableData.table);
      } else {
        setTable({ tableNumber: "—" });
      }
    } catch {
      setError("We couldn't load the menu. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const ensureGuestSession = async () => {
    if (typeof window === "undefined") return;
    const storageKey = `tablefare-guest:${restaurantId}:${tableId}`;
    const cachedToken = window.localStorage.getItem(storageKey);

    try {
      if (cachedToken) {
        const res = await fetch(`/api/guest-session?token=${encodeURIComponent(cachedToken)}`);
        if (res.ok) {
          const payload = await res.json();
          if (payload.session) {
            setGuestSession(payload.session);
            const ordersRes = await fetch(`/api/orders?restaurantId=${encodeURIComponent(restaurantId)}&guestSessionId=${payload.session._id}`);
            if (ordersRes.ok) {
              const ordersPayload = await ordersRes.json();
              const latestOrder = ordersPayload.orders?.[0];
              if (latestOrder) {
                setOrder(latestOrder);
                setScreen("pipeline");
              }
            }
            return;
          }
        }
      }

      const res = await fetch("/api/guest-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, tableId, ttlMinutes: 180 }),
      });
      if (!res.ok) return;
      const payload = await res.json();
      if (payload.session?.token) {
        window.localStorage.setItem(storageKey, payload.session.token);
        setGuestSession(payload.session);
      }
    } catch {
      // Ignore guest-session bootstrap failures; users can still browse the menu.
    }
  };

  useEffect(() => {
    load();
    ensureGuestSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId, tableId]);

  useEffect(() => {
    if (!socket) return;
    const onStatus = (payload: { order: any }) => {
      setOrder(payload.order);
      if (payload.order.status === "ready") soundEngine.play("orderReady");
    };
    socket.on("order:status", onStatus);
    return () => {
      socket.off("order:status", onStatus);
    };
  }, [socket]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ["All", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      const matchesCategory = category === "All" || i.category === category;
      const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [items, category, search]);

  const feePercent = restaurant?.settings.serviceFeePercent ?? 5;

  const placeOrder = async () => {
    soundEngine.unlock();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          tableId,
          items: cart.lines.map((l) => ({
            menuItemId: l.menuItemId,
            quantity: l.quantity,
          })),
          specialInstructions: instructions || undefined,
          serviceFeePercent: feePercent,
          guestToken: guestSession?.token,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrder(data.order);
      cart.clear();
      setCartOpen(false);
      setScreen("pipeline");
    } catch {
      setError("We couldn't place your order. Please try again.");
    }
  };

  const pay = async (method: "card" | "mobile_money" | "cash") => {
    const res = await fetch(`/api/orders/${order._id}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: method }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setOrder(data.order);

    if (data.success && typeof window !== "undefined") {
      const storageKey = `tablefare-guest:${restaurantId}:${tableId}`;
      window.localStorage.removeItem(storageKey);
      setGuestSession(null);
    }

    return Boolean(data.success);
  };

  if (error && !order) {
    return <ErrorState message={error} onRetry={load} />;
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-cream">
      <AnimatePresence mode="wait">
        {screen === "menu" && (
          <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <WelcomeHeader
              restaurantName={restaurant?.name ?? "…"}
              tableNumber={table?.tableNumber ?? "—"}
              search={search}
              onSearchChange={setSearch}
              guestSession={guestSession}
            />
            <div className="px-4 pt-4">
              {!loading && categories.length > 1 && (
                <CategoryNav categories={categories} active={category} onSelect={setCategory} />
              )}
              {loading ? (
                <MenuSkeleton />
              ) : filtered.length === 0 ? (
                <MenuEmptyState query={search} />
              ) : (
                <MenuGrid items={filtered} />
              )}
            </div>
            <FloatingCartButton onOpen={() => setCartOpen(true)} />
            <CartDrawer
              open={cartOpen}
              onClose={() => setCartOpen(false)}
              onCheckout={placeOrder}
              serviceFeePercent={feePercent}
              instructions={instructions}
              onInstructionsChange={setInstructions}
            />
          </motion.div>
        )}

        {screen === "pipeline" && order && (
          <motion.div key="pipeline" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
            <div className="px-5 pt-6">
              <p className="text-xs text-ink-300 font-mono">TABLE {table?.tableNumber}</p>
            </div>
            <OrderPipeline
              status={order.status as OrderStatus}
              orderNumber={order.orderNumber}
              estimatedMinutes={14}
            />
            <div className="px-6 pb-10 pt-2 flex justify-center">
              {order.paymentStatus !== "paid" ? (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setScreen("payment")}
                  className="bg-ink-800 text-cream font-semibold rounded-full px-8 py-3.5"
                >
                  Continue to payment
                </motion.button>
              ) : (
                <span className="text-sage-700 text-sm font-medium bg-sage-50 rounded-full px-4 py-2">
                  Payment received — thank you!
                </span>
              )}
            </div>
          </motion.div>
        )}

        {screen === "payment" && order && (
          <motion.div key="payment" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
            <div className="px-5 pt-6">
              <button
                onClick={() => setScreen("pipeline")}
                className="flex items-center gap-1.5 text-ink-400 text-sm"
              >
                <ArrowLeft size={16} /> Back to your order
              </button>
            </div>
            <PaymentSheet
              total={order.totalAmount}
              onPay={pay}
              onDone={() => setScreen("pipeline")}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CustomerMenuPage({
  params,
}: {
  params: { restaurantId: string; tableId: string };
}) {
  return (
    <CartProvider>
      <CustomerApp restaurantId={params.restaurantId} tableId={params.tableId} />
    </CartProvider>
  );
}

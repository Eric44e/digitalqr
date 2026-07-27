"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, QrCode, CheckCircle2 } from "lucide-react";
import { KanbanBoard } from "@/components/dashboard/KanbanBoard";
import { NotificationBell, type StaffNotification } from "@/components/dashboard/NotificationBell";
import { SoundToggle } from "@/components/dashboard/SoundToggle";
import { ToastStack, type Toast } from "@/components/dashboard/ToastStack";
import { ErrorState } from "@/components/shared/ErrorState";
import { useRestaurantSocket } from "@/components/shared/useSocket";
import { formatCurrency } from "@/lib/utils";
import { soundEngine } from "@/lib/sound";
import type { DashboardOrder } from "@/components/dashboard/OrderCard";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/orderStatus";

// Demo restaurant id — in a multi-tenant deployment this would come from
// the logged-in staff member's session instead of being hardcoded.
const RESTAURANT_ID = process.env.NEXT_PUBLIC_DEMO_RESTAURANT_ID ?? "";

export default function DashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [notifications, setNotifications] = useState<StaffNotification[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bellPulse, setBellPulse] = useState(false);
  const [recentIds, setRecentIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  const { socket, connected } = useRestaurantSocket(RESTAURANT_ID || undefined);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, notifsRes] = await Promise.all([
        fetch(`/api/orders?restaurantId=${RESTAURANT_ID}`),
        fetch(`/api/notifications?restaurantId=${RESTAURANT_ID}`),
      ]);
      if (!ordersRes.ok || !notifsRes.ok) throw new Error();
      const ordersData = await ordersRes.json();
      const notifsData = await notifsRes.json();
      setOrders(ordersData.orders);
      setNotifications(notifsData.notifications);
    } catch {
      setError("We couldn't load the dashboard. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("tablefare-logged-in");
    setAuthorized(stored === "true");
  }, []);

  useEffect(() => {
    if (authorized === false) {
      router.push("/login");
    }
  }, [authorized, router]);

  useEffect(() => {
    if (RESTAURANT_ID && authorized) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized]);

  const pushToast = (title: string, body: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, body }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  };

  useEffect(() => {
    if (!socket) return;

    const onNewOrder = (payload: { order: DashboardOrder }) => {
      setOrders((prev) => [payload.order, ...prev]);
      setRecentIds((prev) => new Set(prev).add(payload.order._id));
      setTimeout(() => {
        setRecentIds((prev) => {
          const next = new Set(prev);
          next.delete(payload.order._id);
          return next;
        });
      }, 1200);

      soundEngine.play("newOrder");
      setBellPulse(true);
      setTimeout(() => setBellPulse(false), 600);
      pushToast("🔔 New Order", `Table ${payload.order.tableNumber} has placed a new order.`);
      setNotifications((prev) => [
        {
          _id: `local-${payload.order._id}`,
          type: "new_order",
          message: `Table ${payload.order.tableNumber} placed a new order.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ]);
    };

    const onUpdated = (payload: { order: DashboardOrder }) => {
      setOrders((prev) => prev.map((o) => (o._id === payload.order._id ? payload.order : o)));
      if (payload.order.paymentStatus === "paid") {
        soundEngine.play("paymentConfirmed");
        pushToast("💳 Payment confirmed", `Order ${payload.order.orderNumber} is paid.`);
      }
    };

    socket.on("order:new", onNewOrder);
    socket.on("order:updated", onUpdated);
    return () => {
      socket.off("order:new", onNewOrder);
      socket.off("order:updated", onUpdated);
    };
  }, [socket]);

  const advance = async (id: string, status: OrderStatus) => {
    // Optimistic update so the card moves instantly for the person who clicked.
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    if (status === "preparing") soundEngine.play("orderAccepted");
    if (status === "ready") soundEngine.play("orderReady");
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
    } catch {
      pushToast("Couldn't update order", "That status change didn't save — please retry.");
      load();
    }
  };

  const activeCount = useMemo(
    () => orders.filter((o) => o.status !== "completed").length,
    [orders]
  );

  const revenueSummary = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const paidRevenue = orders
      .filter((order) => order.paymentStatus === "paid")
      .reduce((sum, order) => sum + order.totalAmount, 0);
    const unpaidRevenue = totalRevenue - paidRevenue;
    const statusCounts = ORDER_STATUSES.reduce((acc, status) => {
      acc[status] = orders.filter((order) => order.status === status).length;
      return acc;
    }, {} as Record<OrderStatus, number>);
    return { totalRevenue, paidRevenue, unpaidRevenue, statusCounts };
  }, [orders]);

  if (authorized === null) {
    return <div className="min-h-screen bg-cream" />;
  }

  if (!authorized) {
    return (
      <ErrorState
        title="Not signed in"
        message="Please sign in through the login page to access the dashboard."
        actionLabel="Go to login"
        onAction={() => router.push("/login")}
      />
    );
  }

  if (!RESTAURANT_ID) {
    return (
      <ErrorState
        title="No restaurant configured"
        message="Set NEXT_PUBLIC_DEMO_RESTAURANT_ID in your .env.local to the seeded restaurant's id, then reload."
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <ToastStack toasts={toasts} />

      <header className="bg-ink-800 text-cream px-6 py-5 flex items-center justify-between sticky top-0 z-20">
        <div>
          <div className="flex items-center gap-2 text-saffron-300 text-xs font-medium tracking-wide">
            <LayoutGrid size={14} />
            <span>STAFF DASHBOARD</span>
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-sage-500" : "bg-clay-500"}`} />
          </div>
          <h1 className="font-display text-2xl mt-1">
            {activeCount} order{activeCount === 1 ? "" : "s"} in the kitchen
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/tables"
            className="hidden sm:flex items-center gap-2 bg-ink-700 border border-ink-600 text-cream text-xs font-medium rounded-full px-3.5 py-2"
          >
            <QrCode size={14} /> Manage tables
          </Link>
          <SoundToggle enabled={soundEnabled} onChange={setSoundEnabled} />
          <NotificationBell notifications={notifications} pulse={bellPulse} />
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Are you sure you want to log out?")) {
                return;
              }
              window.localStorage.removeItem("tablefare-logged-in");
              router.push("/login");
            }}
            className="inline-flex items-center gap-2 bg-clay-100 text-ink-700 text-xs font-medium rounded-full px-3.5 py-2"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="px-6 py-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <div className="bg-white rounded-xl2 border border-clay-100 p-5 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-400">Manager sidebar</p>
            <h2 className="font-display text-xl text-ink-800 mt-3">Revenue tracking</h2>
            <div className="mt-5 space-y-4">
              <div className="rounded-3xl bg-ink-800 px-4 py-4 text-cream">
                <p className="text-xs uppercase tracking-[0.2em] text-ink-200">Total sales</p>
                <p className="text-3xl font-semibold mt-2">{formatCurrency(revenueSummary.totalRevenue)}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-3xl border border-clay-100 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Paid</p>
                  <p className="font-semibold text-ink-800 mt-2">{formatCurrency(revenueSummary.paidRevenue)}</p>
                </div>
                <div className="rounded-3xl border border-clay-100 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Outstanding</p>
                  <p className="font-semibold text-ink-800 mt-2">{formatCurrency(revenueSummary.unpaidRevenue)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl2 border border-clay-100 p-5 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-400">Order pipeline</p>
            <div className="mt-5 space-y-3">
              {ORDER_STATUSES.map((status) => (
                <div key={status} className="flex items-center justify-between text-sm text-ink-600">
                  <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                  <span className="font-semibold text-ink-800">{revenueSummary.statusCounts[status]}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section>
          {error ? (
            <ErrorState message={error} onRetry={load} />
          ) : loading ? (
            <div className="flex gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-72 shrink-0 space-y-3">
                  <div className="h-5 bg-clay-100 rounded animate-pulse w-24" />
                  <div className="h-32 bg-white border border-clay-100 rounded-xl2 animate-pulse" />
                  <div className="h-32 bg-white border border-clay-100 rounded-xl2 animate-pulse" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <CheckCircle2 className="mx-auto text-clay-300" size={40} />
              <h3 className="font-display text-2xl text-ink-800 mt-4">No orders yet</h3>
              <p className="text-ink-400 mt-1">When customers place orders, they will appear here.</p>
            </div>
          ) : (
            <KanbanBoard orders={orders} onAdvance={advance} recentlyArrivedIds={recentIds} />
          )}
        </section>
      </div>
    </div>
  );
}

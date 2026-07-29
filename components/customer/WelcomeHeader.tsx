"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles, UtensilsCrossed } from "lucide-react";

export function WelcomeHeader({
  restaurantName,
  tableNumber,
  search,
  onSearchChange,
  guestSession,
}: {
  restaurantName: string;
  tableNumber: string;
  search: string;
  onSearchChange: (v: string) => void;
  guestSession?: { token: string; expiresAt: string; status: string; orderIds?: string[] } | null;
}) {
  const [deviceIp, setDeviceIp] = useState<string>("Checking your device…" );

  useEffect(() => {
    let cancelled = false;

    fetch("/api/guest-session/ip")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to resolve IP");
        const payload = await res.json();
        if (!cancelled) {
          setDeviceIp(payload.ip || "Device IP unavailable");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDeviceIp("Device IP unavailable");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <div className="bg-ink-800 text-cream rounded-b-xl3 px-5 pt-8 pb-6 shadow-lifted">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <div className="flex items-center gap-2 text-saffron-300 text-sm font-medium tracking-wide">
            <UtensilsCrossed size={16} />
            <span>{restaurantName}</span>
          </div>
          <h1 className="font-display text-3xl mt-2 leading-tight">
            Welcome 👋
          </h1>
          <p className="text-ink-200 mt-1">
            You&apos;re at <span className="font-mono text-saffron-300">Table {tableNumber}</span>
          </p>
        </div>
        <div className="rounded-full bg-ink-700 border border-ink-600 h-14 w-14 flex items-center justify-center font-mono text-saffron-300 text-lg">
          {tableNumber}
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="font-display italic text-xl text-clay-100 mt-4"
      >
        What are you in the mood for today?
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="mt-4 flex items-center gap-2 bg-ink-700/70 rounded-full px-4 py-3 border border-ink-600"
      >
        <Search size={18} className="text-ink-300" />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search the menu…"
          className="bg-transparent outline-none placeholder:text-ink-300 text-cream w-full text-sm"
        />
      </motion.div>

      {guestSession && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
          className="mt-4 rounded-2xl border border-saffron-300/30 bg-saffron-100/10 p-3"
        >
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-saffron-300">
            <Sparkles size={12} />
            <span>Device access</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-cream">{deviceIp}</p>
          <p className="mt-1 text-xs text-ink-200">
            Your session stays active for this visit until the payment is confirmed.
          </p>
        </motion.div>
      )}
    </div>
  );
}

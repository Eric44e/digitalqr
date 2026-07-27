"use client";

import { motion } from "framer-motion";
import { Search, UtensilsCrossed } from "lucide-react";

export function WelcomeHeader({
  restaurantName,
  tableNumber,
  search,
  onSearchChange,
}: {
  restaurantName: string;
  tableNumber: string;
  search: string;
  onSearchChange: (v: string) => void;
}) {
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
    </div>
  );
}

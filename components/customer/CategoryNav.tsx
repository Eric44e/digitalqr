"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function CategoryNav({
  categories,
  active,
  onSelect,
}: {
  categories: string[];
  active: string;
  onSelect: (c: string) => void;
}) {
  return (
    <div className="sticky top-0 z-20 mb-4 rounded-2xl border border-clay-100 bg-white/95 px-3 py-3 shadow-sm backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-400">Browse by mood</p>
        <span className="rounded-full bg-saffron-100 px-2.5 py-1 text-[11px] font-medium text-ink-600">{categories.length - 1} options</span>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((c) => {
          const isActive = c === active;
          return (
            <button
              key={c}
              onClick={() => onSelect(c)}
              className={cn(
                "relative whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm",
                isActive ? "text-ink-800 shadow-saffron-100" : "text-ink-400 hover:text-ink-600"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="category-pill"
                  className="absolute inset-0 bg-saffron-100 rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative">{c}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

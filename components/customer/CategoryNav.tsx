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
    <div className="sticky top-0 z-20 bg-cream/90 backdrop-blur-sm border-b border-clay-100 px-4 py-3 -mx-4">
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((c) => {
          const isActive = c === active;
          return (
            <button
              key={c}
              onClick={() => onSelect(c)}
              className={cn(
                "relative whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors",
                isActive ? "text-ink-800" : "text-ink-400 hover:text-ink-600"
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

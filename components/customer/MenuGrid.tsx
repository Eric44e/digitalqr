"use client";

import { motion } from "framer-motion";
import { SearchX } from "lucide-react";
import { ProductCard, type MenuItemDTO } from "./ProductCard";

export function MenuSkeleton() {
  return (
    <div className="flex flex-col gap-3 mt-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-3 p-3 bg-white rounded-xl2 border border-clay-100">
          <div className="h-20 w-20 rounded-xl bg-clay-100 animate-pulse shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-clay-100 rounded animate-pulse w-2/3" />
            <div className="h-3 bg-clay-100 rounded animate-pulse w-full" />
            <div className="h-3 bg-clay-100 rounded animate-pulse w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MenuEmptyState({ query }: { query: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center text-center py-16 px-6"
    >
      <div className="h-14 w-14 rounded-full bg-clay-100 flex items-center justify-center text-ink-300 mb-4">
        <SearchX size={24} />
      </div>
      <h3 className="font-display text-xl text-ink-800">No dishes match &ldquo;{query}&rdquo;</h3>
      <p className="text-ink-400 text-sm mt-1">Try a different search, or browse another category.</p>
    </motion.div>
  );
}

export function MenuGrid({ items }: { items: MenuItemDTO[] }) {
  return (
    <div className="flex flex-col gap-3 mt-4 pb-28">
      {items.map((item, i) => (
        <ProductCard key={item._id} item={item} index={i} />
      ))}
    </div>
  );
}

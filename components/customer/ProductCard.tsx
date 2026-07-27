"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, Leaf, Flame } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useCart } from "./CartContext";
import { soundEngine } from "@/lib/sound";

export type MenuItemDTO = {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  dietary: string[];
  available: boolean;
  featured: boolean;
};

const DIETARY_ICON: Record<string, React.ReactNode> = {
  vegetarian: <Leaf size={12} />,
  spicy: <Flame size={12} />,
};

export function ProductCard({ item, index }: { item: MenuItemDTO; index: number }) {
  const { lines, add, setQuantity } = useCart();
  const line = lines.find((l) => l.menuItemId === item._id);
  const quantity = line?.quantity ?? 0;

  const handleAdd = () => {
    soundEngine.play("addToCart");
    add({
      menuItemId: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
      className={cn(
        "bg-white rounded-xl2 border border-clay-100 overflow-hidden shadow-soft flex gap-3 p-3",
        !item.available && "opacity-50"
      )}
    >
      <div className="relative h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-clay-100">
        {item.image ? (
          <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
        ) : null}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg text-ink-800 leading-snug truncate">{item.name}</h3>
          <span className="font-mono text-sm text-ink-600 shrink-0">{formatCurrency(item.price)}</span>
        </div>
        <p className="text-sm text-ink-400 line-clamp-2 mt-0.5">{item.description}</p>

        <div className="flex items-center justify-between mt-2">
          <div className="flex gap-1.5">
            {item.dietary.map((d) => (
              <span
                key={d}
                className="flex items-center gap-1 text-[11px] text-sage-700 bg-sage-50 px-2 py-0.5 rounded-full"
              >
                {DIETARY_ICON[d]} {d}
              </span>
            ))}
          </div>

          {!item.available ? (
            <span className="text-xs text-burgundy-500 font-medium">Sold out</span>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {quantity === 0 ? (
                <motion.button
                  key="add"
                  whileTap={{ scale: 0.92 }}
                  onClick={handleAdd}
                  className="flex items-center gap-1 bg-ink-800 text-cream text-xs font-medium px-3 py-1.5 rounded-full"
                >
                  <Plus size={13} /> Add
                </motion.button>
              ) : (
                <motion.div
                  key="stepper"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-2 bg-ink-800 rounded-full px-1 py-1"
                >
                  <button
                    onClick={() => setQuantity(item._id, quantity - 1)}
                    className="h-6 w-6 flex items-center justify-center rounded-full text-cream active:scale-90 transition-transform"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="text-cream text-xs font-mono w-4 text-center">{quantity}</span>
                  <button
                    onClick={() => {
                      soundEngine.play("addToCart");
                      setQuantity(item._id, quantity + 1);
                    }}
                    className="h-6 w-6 flex items-center justify-center rounded-full bg-saffron-500 text-ink-800 active:scale-90 transition-transform"
                    aria-label="Increase quantity"
                  >
                    <Plus size={13} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
}

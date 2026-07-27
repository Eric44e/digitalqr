"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type CartLine = {
  menuItemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  notes?: string;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartLine, "quantity">, quantity?: number) => void;
  remove: (menuItemId: string) => void;
  setQuantity: (menuItemId: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const add: CartContextValue["add"] = (item, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.menuItemId === item.menuItemId);
      if (existing) {
        return prev.map((l) =>
          l.menuItemId === item.menuItemId ? { ...l, quantity: l.quantity + quantity } : l
        );
      }
      return [...prev, { ...item, quantity }];
    });
  };

  const remove: CartContextValue["remove"] = (menuItemId) => {
    setLines((prev) => prev.filter((l) => l.menuItemId !== menuItemId));
  };

  const setQuantity: CartContextValue["setQuantity"] = (menuItemId, quantity) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.menuItemId !== menuItemId);
      return prev.map((l) => (l.menuItemId === menuItemId ? { ...l, quantity } : l));
    });
  };

  const clear = () => setLines([]);

  const count = useMemo(() => lines.reduce((s, l) => s + l.quantity, 0), [lines]);
  const subtotal = useMemo(() => lines.reduce((s, l) => s + l.price * l.quantity, 0), [lines]);

  return (
    <CartContext.Provider value={{ lines, count, subtotal, add, remove, setQuantity, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";

export type StaffNotification = {
  _id: string;
  type: string;
  message: string;
  createdAt: string;
  read: boolean;
};

export function NotificationBell({
  notifications,
  pulse,
}: {
  notifications: StaffNotification[];
  pulse: boolean;
}) {
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <motion.button
        onClick={() => setOpen((v) => !v)}
        animate={pulse ? { rotate: [0, -12, 10, -6, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="relative h-10 w-10 rounded-full bg-ink-700 border border-ink-600 flex items-center justify-center text-cream"
        aria-label="Notifications"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-saffron-500 text-ink-800 text-[10px] font-bold flex items-center justify-center animate-pulse-ring">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white rounded-xl2 border border-clay-100 shadow-lifted z-40"
            >
              <div className="px-4 py-3 border-b border-clay-100">
                <p className="font-display text-lg text-ink-800">Notifications</p>
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-ink-400 px-4 py-8 text-center">Nothing yet — new orders will show up here.</p>
              ) : (
                <div className="divide-y divide-clay-100">
                  {notifications.map((n) => (
                    <div key={n._id} className="px-4 py-3 text-sm">
                      <p className="text-ink-700">{n.message}</p>
                      <p className="text-xs text-ink-300 mt-0.5">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

let sharedSocket: Socket | null = null;

function getSocket() {
  if (!sharedSocket) {
    sharedSocket = io({ path: "/socket.io", autoConnect: true });
  }
  return sharedSocket;
}

/** Joins the staff dashboard room for a restaurant and returns the live socket. */
export function useRestaurantSocket(restaurantId: string | undefined) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!restaurantId) return;
    const socket = getSocket();
    socketRef.current = socket;

    const join = () => {
      socket.emit("join:restaurant", restaurantId);
      setConnected(true);
    };

    if (socket.connected) join();
    socket.on("connect", join);
    socket.on("disconnect", () => setConnected(false));

    return () => {
      socket.off("connect", join);
    };
  }, [restaurantId]);

  return { socket: socketRef.current, connected };
}

/** Joins a single table's room so a customer only hears about their own order. */
export function useTableSocket(restaurantId: string | undefined, tableId: string | undefined) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!restaurantId || !tableId) return;
    const socket = getSocket();
    socketRef.current = socket;

    const join = () => {
      socket.emit("join:table", { restaurantId, tableId });
      setConnected(true);
    };

    if (socket.connected) join();
    socket.on("connect", join);
    socket.on("disconnect", () => setConnected(false));

    return () => {
      socket.emit("leave:table", { restaurantId, tableId });
      socket.off("connect", join);
    };
  }, [restaurantId, tableId]);

  return { socket: socketRef.current, connected };
}

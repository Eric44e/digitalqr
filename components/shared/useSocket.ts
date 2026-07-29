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
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!restaurantId) return;
    const nextSocket = getSocket();
    socketRef.current = nextSocket;
    setSocket(nextSocket);

    const join = () => {
      nextSocket.emit("join:restaurant", restaurantId);
      setConnected(true);
    };
    const handleDisconnect = () => setConnected(false);

    if (nextSocket.connected) join();
    nextSocket.on("connect", join);
    nextSocket.on("disconnect", handleDisconnect);

    return () => {
      nextSocket.off("connect", join);
      nextSocket.off("disconnect", handleDisconnect);
    };
  }, [restaurantId]);

  return { socket, connected };
}

/** Joins a single table's room so a customer only hears about their own order. */
export function useTableSocket(restaurantId: string | undefined, tableId: string | undefined) {
  const socketRef = useRef<Socket | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!restaurantId || !tableId) return;
    const nextSocket = getSocket();
    socketRef.current = nextSocket;
    setSocket(nextSocket);

    const join = () => {
      nextSocket.emit("join:table", { restaurantId, tableId });
      setConnected(true);
    };
    const handleDisconnect = () => setConnected(false);

    if (nextSocket.connected) join();
    nextSocket.on("connect", join);
    nextSocket.on("disconnect", handleDisconnect);

    return () => {
      nextSocket.emit("leave:table", { restaurantId, tableId });
      nextSocket.off("connect", join);
      nextSocket.off("disconnect", handleDisconnect);
    };
  }, [restaurantId, tableId]);

  return { socket, connected };
}

import type { Server } from "socket.io";

declare global {
  // eslint-disable-next-line no-var
  var __tablefare_io: Server | undefined;
}

/**
 * Returns the Socket.IO server instance created in server.js, or null if
 * it hasn't been initialized yet (e.g. during `next build`). API routes
 * should no-op broadcasts when this is null rather than throwing, so the
 * app still works without a live socket layer (e.g. in tests).
 */
export function getIO(): Server | null {
  return global.__tablefare_io ?? null;
}

export function emitToRestaurant(restaurantId: string, event: string, payload: unknown) {
  getIO()?.to(`restaurant:${restaurantId}`).emit(event, payload);
}

export function emitToTable(restaurantId: string, tableId: string, event: string, payload: unknown) {
  getIO()?.to(`table:${restaurantId}:${tableId}`).emit(event, payload);
}

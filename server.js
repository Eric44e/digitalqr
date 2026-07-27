// Custom server: Next.js request handling + a Socket.IO server sharing the
// same HTTP server. Real-time events flow through two rooms per restaurant:
//   `restaurant:<id>`        — staff dashboard clients
//   `table:<restaurantId>:<tableId>` — the single customer session at a table
//
// This keeps every broadcast scoped: a kitchen update for table 12 never
// reaches table 4, and customer order pings never leak to another restaurant.

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    path: "/socket.io",
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    socket.on("join:restaurant", (restaurantId) => {
      socket.join(`restaurant:${restaurantId}`);
    });

    socket.on("join:table", ({ restaurantId, tableId }) => {
      socket.join(`table:${restaurantId}:${tableId}`);
    });

    socket.on("leave:table", ({ restaurantId, tableId }) => {
      socket.leave(`table:${restaurantId}:${tableId}`);
    });
  });

  // Make the io instance reachable from API route handlers via a global,
  // since Next.js API routes don't share module scope with server.js in dev
  // hot-reload. See lib/socket.ts for the accessor.
  global.__tablefare_io = io;

  httpServer.listen(port, () => {
    console.log(`> Tablefare ready on http://localhost:${port}`);
  });
});

# Tablefare

A premium, real-time QR ordering platform for restaurants — a single-page
experience that takes a guest from scanning a table's QR code to a
live-updating kitchen pipeline and a verified payment, plus a real-time
staff command center to run it all from.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS ·
MongoDB / Mongoose · Socket.IO · Framer Motion · Web Audio API · Lucide
React**.

---

## What's inside

- **Customer ordering SPA** (`/menu/[restaurantId]/table/[tableId]`) —
  mobile-first menu with search, categories, animated cart, a live order
  pipeline (a radial "plate" progress ring), and a payment flow. All view
  transitions happen in place with Framer Motion — no page reloads.
- **Staff dashboard** (`/dashboard`) — a real-time Kanban board of orders
  (New → Confirmed → Preparing → Ready → Served), a notification bell with
  a live feed, toast pop-ups, and a sound on/off control.
- **Table & QR management** (`/tables`) — create tables and generate,
  download, or print their QR codes.
- **Real-time layer** — a custom server (`server.js`) runs Socket.IO
  alongside Next.js. New orders and status/payment changes broadcast
  instantly to the right dashboard and the right table only.
- **Notification sounds** — synthesized in-browser with the Web Audio API
  (`lib/sound.ts`), so there are no audio assets to ship. Respects
  autoplay restrictions: sound only plays after a real user interaction
  unlocks it.
- **Payments** — verified server-side (`lib/payments.ts`, `POST
  /api/orders/[id]/pay`). The frontend never sets its own "paid" state;
  it only reflects what the backend confirms. The provider interface is
  swappable for a real processor (Stripe, mobile money, etc.).

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in MONGODB_URI
```

You need a MongoDB instance reachable at `MONGODB_URI` (a local
`mongod`, Docker, or Atlas all work).

```bash
npm run seed
```

This creates a demo restaurant ("The Copper Fig") with a full menu and
eight tables, and prints:

- the restaurant's id — put it in `.env.local` as
  `NEXT_PUBLIC_DEMO_RESTAURANT_ID`
- a sample table URL you can open directly to try the customer menu

```bash
npm run dev
```

Then open:

- `http://localhost:3000` — landing page
- `http://localhost:3000/tables` — grab a table's QR / direct link
- `http://localhost:3000/dashboard` — staff view (open alongside a table
  in another tab or device to watch orders arrive live)

## Project structure

```
app/
  api/                     REST endpoints (menu, orders, tables, payments…)
  menu/[restaurantId]/table/[tableId]/   customer ordering SPA
  dashboard/               staff command center
  tables/                  QR / table management
components/
  customer/                menu, cart, pipeline, payment UI
  dashboard/               kanban board, order cards, notifications
  shared/                  socket hook, error/empty states
lib/                       db connection, socket helpers, sound engine,
                            order-status copy, payments, utils
models/                    Mongoose schemas
scripts/seed.ts            demo data
server.js                  Next.js + Socket.IO custom server
```

## Real-time flow

```
Customer places order  →  POST /api/orders
                           → saved to MongoDB
                           → io.to("restaurant:<id>").emit("order:new")
                           → staff dashboard updates instantly + sound + toast

Staff advances status   →  PATCH /api/orders/[id]
                           → io.to("restaurant:<id>").emit("order:updated")
                           → io.to("table:<restId>:<tableId>").emit("order:status")
                           → that guest's pipeline animates to the new stage
```

## Notes for production

- Swap `lib/payments.ts`'s `charge()` for a real provider — the route
  handlers already treat the backend as the single source of truth for
  payment status.
- Add authentication for `/dashboard` and `/tables` (the `User` model
  already has `role`s: owner, manager, kitchen, server) before deploying
  publicly.
- The dashboard and tables pages currently read a single restaurant id
  from `NEXT_PUBLIC_DEMO_RESTAURANT_ID` for simplicity; a multi-tenant
  deployment would derive it from the signed-in staff member's session
  instead.

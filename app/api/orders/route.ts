import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import MenuItem from "@/models/MenuItem";
import Table from "@/models/Table";
import Notification from "@/models/Notification";
import GuestSession from "@/models/GuestSession";
import { emitToRestaurant } from "@/lib/socket";
import { generateOrderNumber } from "@/lib/utils";

const createOrderSchema = z.object({
  restaurantId: z.string().min(1),
  tableId: z.string().min(1),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.number().int().positive(),
        notes: z.string().optional(),
      })
    )
    .min(1),
  specialInstructions: z.string().optional(),
  serviceFeePercent: z.number().min(0).max(100).default(5),
  guestToken: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");
    const tableId = searchParams.get("tableId");
    const status = searchParams.get("status");
    const guestSessionId = searchParams.get("guestSessionId");

    if (!restaurantId) {
      return NextResponse.json({ error: "restaurantId is required." }, { status: 400 });
    }

    const query: Record<string, unknown> = { restaurantId };
    if (tableId) query.tableId = tableId;
    if (status) query.status = status;
    if (guestSessionId) query.guestSessionId = guestSessionId;

    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/orders failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = createOrderSchema.parse(await req.json());

    const menuItemIds = body.items.map((i) => i.menuItemId);
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } }).lean();
    const menuItemMap = new Map(menuItems.map((m) => [(m._id as unknown as string).toString(), m]));

    const table = await Table.findById(body.tableId).lean<{ _id: unknown; tableNumber: string }>();
    if (!table) {
      return NextResponse.json({ error: "We couldn't find your table." }, { status: 404 });
    }

    const orderItems = body.items.map((line) => {
      const menuItem = menuItemMap.get(line.menuItemId);
      if (!menuItem) {
        throw new Error(`Menu item ${line.menuItemId} is no longer available.`);
      }
      if (!menuItem.available) {
        throw new Error(`${menuItem.name} just sold out — please remove it and try again.`);
      }
      return {
        menuItemId: menuItem._id as unknown,
        name: menuItem.name,
        price: menuItem.price,
        quantity: line.quantity,
        notes: line.notes,
      };
    });

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const serviceFee = Math.round(subtotal * (body.serviceFeePercent / 100) * 100) / 100;
    const totalAmount = Math.round((subtotal + serviceFee) * 100) / 100;

    const orderCount = await Order.countDocuments({ restaurantId: body.restaurantId });

    let guestSessionId: unknown = undefined;
    if (body.guestToken) {
      const guestSession = await GuestSession.findOne({
        token: body.guestToken,
        restaurantId: body.restaurantId,
        tableId: body.tableId,
        status: "active",
      });
      if (guestSession) {
        guestSessionId = guestSession._id;
        guestSession.lastSeenAt = new Date();
        await guestSession.save();
      }
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(orderCount + 1),
      restaurantId: body.restaurantId,
      tableId: body.tableId,
      tableNumber: table.tableNumber,
      items: orderItems,
      subtotal,
      serviceFee,
      totalAmount,
      specialInstructions: body.specialInstructions,
      status: "received",
      paymentStatus: "unpaid",
      guestSessionId,
    });

    await Table.findByIdAndUpdate(body.tableId, { status: "occupied" });

    if (body.guestToken) {
      const guestSession = await GuestSession.findOne({ token: body.guestToken, restaurantId: body.restaurantId, tableId: body.tableId, status: "active" });
      if (guestSession) {
        const existingOrderIds = (guestSession.orderIds ?? []) as unknown[];
        if (!existingOrderIds.some((id: unknown) => String(id) === order._id.toString())) {
          guestSession.orderIds = [...existingOrderIds, order._id];
        }
        guestSession.lastSeenAt = new Date();
        await guestSession.save();
      }
    }

    await Notification.create({
      restaurantId: body.restaurantId,
      type: "new_order",
      message: `Table ${table.tableNumber} placed a new order.`,
      recipient: "staff",
      orderId: order._id,
    });

    // Real-time: tell the kitchen dashboard immediately.
    emitToRestaurant(body.restaurantId, "order:new", { order });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "That order doesn't look right.", details: err.issues }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "We couldn't place your order. Please try again.";
    console.error("POST /api/orders failed", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

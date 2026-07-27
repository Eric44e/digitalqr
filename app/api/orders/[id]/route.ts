import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Notification from "@/models/Notification";
import { emitToRestaurant, emitToTable } from "@/lib/socket";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/orderStatus";

const updateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  paymentMethod: z.string().optional(),
});

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const order = await Order.findById(params.id).lean();
    if (!order) {
      return NextResponse.json({ error: "That order doesn't exist." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    console.error("GET /api/orders/[id] failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const body = updateSchema.parse(await req.json());

    const order = await Order.findById(params.id);
    if (!order) {
      return NextResponse.json({ error: "That order doesn't exist." }, { status: 404 });
    }

    if (body.status) {
      order.status = body.status;
      order.statusHistory.push({ status: body.status, at: new Date() });
    }
    if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
    if (body.paymentMethod) order.paymentMethod = body.paymentMethod;

    await order.save();

    const restaurantId = order.restaurantId.toString();
    const tableId = order.tableId.toString();

    // Real-time: staff dashboard always gets the update...
    emitToRestaurant(restaurantId, "order:updated", { order });
    // ...and the customer's table gets a friendly live status push.
    emitToTable(restaurantId, tableId, "order:status", { order });

    if (body.status === "confirmed") {
      await Notification.create({
        restaurantId,
        type: "order_accepted",
        message: `Order ${order.orderNumber} was accepted by the kitchen.`,
        recipient: "customer",
        orderId: order._id,
      });
    }
    if (body.status === "ready") {
      await Notification.create({
        restaurantId,
        type: "order_ready",
        message: `Order ${order.orderNumber} is ready to serve.`,
        recipient: "staff",
        orderId: order._id,
      });
    }
    if (body.paymentStatus === "paid") {
      await Notification.create({
        restaurantId,
        type: "payment_confirmed",
        message: `Payment confirmed for order ${order.orderNumber}.`,
        recipient: "staff",
        orderId: order._id,
      });
      emitToTable(restaurantId, tableId, "payment:confirmed", { order });
    }

    return NextResponse.json({ order });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "That update doesn't look right.", details: err.issues }, { status: 400 });
    }
    console.error("PATCH /api/orders/[id] failed", err);
    return NextResponse.json({ error: "We couldn't update that order. Please try again." }, { status: 500 });
  }
}

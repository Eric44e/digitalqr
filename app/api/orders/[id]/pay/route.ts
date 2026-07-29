import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Notification from "@/models/Notification";
import GuestSession from "@/models/GuestSession";
import { emitToRestaurant, emitToTable } from "@/lib/socket";
import { charge, type PaymentProvider } from "@/lib/payments";

const paySchema = z.object({
  provider: z.enum(["card", "mobile_money", "cash"]).default("card"),
});

/**
 * Payment is always verified here, server-side, against the order's actual
 * total — the client never gets to assert "paid" on its own. Swap the
 * `charge()` implementation in lib/payments.ts for a real provider (Stripe,
 * Flutterwave, etc.) without touching this route.
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const { provider } = paySchema.parse(await req.json());

    const order = await Order.findById(params.id);
    if (!order) {
      return NextResponse.json({ error: "That order doesn't exist." }, { status: 404 });
    }
    if (order.paymentStatus === "paid") {
      return NextResponse.json({ order }); // idempotent
    }

    order.paymentStatus = "processing";
    await order.save();

    const result = await charge({
      amount: order.totalAmount,
      currency: "USD",
      provider: provider as PaymentProvider,
      orderId: order._id.toString(),
    });

    order.paymentStatus = result.success ? "paid" : "failed";
    if (result.success) order.paymentMethod = provider;
    await order.save();

    const restaurantId = order.restaurantId.toString();
    const tableId = order.tableId.toString();

    emitToRestaurant(restaurantId, "order:updated", { order });
    emitToTable(restaurantId, tableId, "order:status", { order });

    if (result.success) {
      emitToTable(restaurantId, tableId, "payment:confirmed", { order });

      if (order.guestSessionId) {
        const guestSession = await GuestSession.findById(order.guestSessionId);
        if (guestSession) {
          guestSession.status = "expired";
          guestSession.completedAt = new Date();
          guestSession.lastSeenAt = new Date();
          guestSession.expiresAt = new Date();
          await guestSession.save();
          await GuestSession.deleteOne({ _id: order.guestSessionId });
        }
      }

      await Notification.create({
        restaurantId,
        type: "payment_confirmed",
        message: `Payment confirmed for order ${order.orderNumber}.`,
        recipient: "staff",
        orderId: order._id,
      });
    }

    return NextResponse.json({ order, success: result.success });
  } catch (err) {
    console.error("POST /api/orders/[id]/pay failed", err);
    return NextResponse.json({ error: "We couldn't process that payment. Please try again." }, { status: 500 });
  }
}

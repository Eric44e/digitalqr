import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import GuestSession from "@/models/GuestSession";

const createGuestSessionSchema = z.object({
  restaurantId: z.string().min(1),
  tableId: z.string().min(1),
  ttlMinutes: z.number().int().positive().default(60),
});

function createGuestToken() {
  return `guest_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = createGuestSessionSchema.parse(await req.json());

    const expiresAt = new Date(Date.now() + body.ttlMinutes * 60 * 1000);
    const session = await GuestSession.create({
      token: createGuestToken(),
      restaurantId: body.restaurantId,
      tableId: body.tableId,
      expiresAt,
      status: "active",
    });

    return NextResponse.json({ session });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid guest session payload." }, { status: 400 });
    }
    return NextResponse.json({ error: "We couldn't create your guest session." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");
    if (!token) {
      return NextResponse.json({ error: "token is required." }, { status: 400 });
    }

    const session = await GuestSession.findOne({ token }).lean<{ _id: unknown; expiresAt: Date; status: string; token: string; restaurantId: unknown; tableId: unknown; orderIds?: unknown[]; lastSeenAt?: Date; startedAt?: Date; createdAt?: Date; updatedAt?: Date }>();
    if (!session) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }

    if (new Date(session.expiresAt) < new Date()) {
      await GuestSession.updateOne({ _id: session._id }, { status: "expired" });
      return NextResponse.json({ error: "Session expired." }, { status: 410 });
    }

    return NextResponse.json({ session });
  } catch (err) {
    return NextResponse.json({ error: "We couldn't load your guest session." }, { status: 500 });
  }
}

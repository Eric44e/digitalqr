import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Table from "@/models/Table";

const createTableSchema = z.object({
  restaurantId: z.string().min(1),
  tableNumber: z.string().min(1),
  seats: z.number().int().positive().optional(),
  appUrl: z.string().url().optional(),
});

function resolveBaseUrl(req: Request, providedUrl?: string | null) {
  if (providedUrl) return providedUrl;

  const origin = req.headers.get("origin");
  if (origin) return origin;

  const forwardedProto = req.headers.get("x-forwarded-proto");
  const forwardedHost = req.headers.get("x-forwarded-host");
  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return process.env.NEXT_PUBLIC_APP_URL ?? "https://digitalqr-ksj65egny-eric44es-projects.vercel.app";
}

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");
    if (!restaurantId) {
      return NextResponse.json({ error: "restaurantId is required." }, { status: 400 });
    }
    const tables = await Table.find({ restaurantId }).sort({ tableNumber: 1 }).lean();
    return NextResponse.json({ tables });
  } catch (err) {
    console.error("GET /api/tables failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = createTableSchema.parse(await req.json());

    const baseUrl = resolveBaseUrl(req, body.appUrl);
    const tableId = new mongoose.Types.ObjectId();
    const qrCode = `${baseUrl}/menu/${body.restaurantId}/table/${tableId.toString()}`;

    const table = await Table.create({
      _id: tableId,
      restaurantId: body.restaurantId,
      tableNumber: body.tableNumber,
      seats: body.seats ?? 2,
      qrCode,
    });

    return NextResponse.json({ table }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "That table info doesn't look right.", details: err.issues }, { status: 400 });
    }
    console.error("POST /api/tables failed", err);
    return NextResponse.json({ error: "We couldn't create that table. Please try again." }, { status: 500 });
  }
}

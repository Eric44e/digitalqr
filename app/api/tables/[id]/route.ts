import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Table from "@/models/Table";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const table = await Table.findById(params.id).lean();
    if (!table) {
      return NextResponse.json({ error: "We couldn't find that table." }, { status: 404 });
    }
    return NextResponse.json({ table });
  } catch (err) {
    console.error("GET /api/tables/[id] failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

const updateSchema = z.object({
  tableNumber: z.string().min(1).optional(),
  status: z.enum(["available", "occupied", "needs_attention"]).optional(),
  seats: z.number().int().positive().optional(),
  regenerateQr: z.boolean().optional(),
  appUrl: z.string().url().optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const body = updateSchema.parse(await req.json());

    const table = await Table.findById(params.id);
    if (!table) {
      return NextResponse.json({ error: "That table doesn't exist." }, { status: 404 });
    }

    if (body.tableNumber) table.tableNumber = body.tableNumber;
    if (body.status) table.status = body.status;
    if (body.seats) table.seats = body.seats;
    if (body.regenerateQr) {
      const baseUrl = body.appUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? "https://digitalqr-ksj65egny-eric44es-projects.vercel.app";
      table.qrCode = `${baseUrl}/menu/${table.restaurantId.toString()}/table/${table._id.toString()}`;
    }

    await table.save();
    return NextResponse.json({ table });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "That update doesn't look right.", details: err.issues }, { status: 400 });
    }
    console.error("PATCH /api/tables/[id] failed", err);
    return NextResponse.json({ error: "We couldn't update that table. Please try again." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    await Table.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/tables/[id] failed", err);
    return NextResponse.json({ error: "We couldn't remove that table. Please try again." }, { status: 500 });
  }
}

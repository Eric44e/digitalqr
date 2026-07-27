import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Restaurant from "@/models/Restaurant";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    if (!mongoose.isValidObjectId(params.id)) {
      return NextResponse.json({ error: "We couldn't find that restaurant." }, { status: 404 });
    }

    const restaurant = await Restaurant.findById(params.id).lean();
    if (!restaurant) {
      return NextResponse.json({ error: "We couldn't find that restaurant." }, { status: 404 });
    }

    return NextResponse.json({ restaurant });
  } catch (err) {
    console.error("GET /api/restaurants/id/[id] failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

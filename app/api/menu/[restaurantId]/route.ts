import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MenuItem from "@/models/MenuItem";

export async function GET(_req: Request, { params }: { params: { restaurantId: string } }) {
  try {
    await connectDB();
    const items = await MenuItem.find({ restaurantId: params.restaurantId })
      .sort({ category: 1, featured: -1, name: 1 })
      .lean();

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/menu/[restaurantId] failed", err);
    return NextResponse.json(
      { error: "We couldn't load the menu. Please try again." },
      { status: 500 }
    );
  }
}

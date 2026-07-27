import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Restaurant from "@/models/Restaurant";

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  try {
    await connectDB();
    const restaurant = await Restaurant.findOne({ slug: params.slug }).lean();

    if (!restaurant) {
      return NextResponse.json({ error: "We couldn't find that restaurant." }, { status: 404 });
    }

    return NextResponse.json({ restaurant });
  } catch (err) {
    console.error("GET /api/restaurants/[slug] failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

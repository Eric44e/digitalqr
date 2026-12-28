
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";

// Prevent Next.js from attempting static rendering
export const dynamic = "force-dynamic";

// Ensure this API runs in the Node.js environment
export const runtime = "nodejs";

// GET: Fetch restaurant staff notifications
export async function GET(req: NextRequest) {
  try {
    // Connect to MongoDB
    await connectDB();

    // Extract restaurant ID from the request URL
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");

    // Validate restaurant ID
    if (!restaurantId) {
      return NextResponse.json(
        {
          success: false,
          error: "restaurantId is required.",
        },
        { status: 400 }
      );
    }

    // Retrieve the latest 50 staff notifications
    const notifications = await Notification.find({
      restaurantId,
      recipient: "staff",
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    // Return notifications
    return NextResponse.json(
      {
        success: true,
        count: notifications.length,
        notifications,
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("GET /api/notifications failed:", err);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}

// /app/api/admin/migrate-orders/route.ts
// Migration script to add status field to existing orders
import connect from "@/lib/mongoose";
import Order from "@/models/Order";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth";

export async function POST(req: Request) {
  await connect();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    verifyJwt(token);
  } catch (e) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    // Update all orders without status field
    const result = await Order.updateMany(
      { status: { $exists: false } },
      { 
        $set: { 
          status: "pending",
          updatedAt: new Date()
        }
      }
    );

    return NextResponse.json({ 
      success: true, 
      message: `Migration completed. Updated ${result.modifiedCount} orders.` 
    });
  } catch (error: any) {
    return NextResponse.json({ 
      error: "Migration failed", 
      details: error.message 
    }, { status: 500 });
  }
}


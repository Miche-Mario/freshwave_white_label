// /app/api/payment/confirm/route.ts
import connect from "@/lib/mongoose";
import Order from "@/models/Order";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  await connect();
  const { orderId } = await req.json();

  if (!orderId) return NextResponse.json({ error: "orderId required" }, { status: 400 });

  const order = await Order.findById(orderId);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  order.paymentConfirmed = true;
  await order.save();

  return NextResponse.json({ success: true });
}








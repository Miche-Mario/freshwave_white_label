// /app/api/admin/orders/route.ts
import connect from "@/lib/mongoose";
import Order from "@/models/Order";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth";

export async function GET(req: Request) {
  await connect();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    verifyJwt(token);
  } catch (e) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const status = searchParams.get("status");
  const serviceType = searchParams.get("serviceType");
  const paymentMethod = searchParams.get("paymentMethod");

  // Build filter query
  const filter: any = {};
  
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      filter.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (status && ["pending", "first_payment_received", "second_payment_received", "delivered", "cancelled"].includes(status)) {
    filter.status = status;
  }

  if (serviceType && (serviceType === "simple" || serviceType === "full")) {
    filter.serviceType = serviceType;
  }

  if (paymentMethod && (paymentMethod === "cash" || paymentMethod === "transfer")) {
    filter.paymentMethod = paymentMethod;
  }

  // Ensure all orders have a status field (migration for old orders)
  await Order.updateMany(
    { status: { $exists: false } },
    { $set: { status: "pending", updatedAt: new Date() } }
  );

  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  
  // Ensure status is set for all orders in response
  const ordersWithStatus = orders.map(order => ({
    ...order,
    status: order.status || "pending"
  }));
  
  return NextResponse.json({ orders: ordersWithStatus });
}

export async function PATCH(req: Request) {
  await connect();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    verifyJwt(token);
  } catch (e) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { orderId, status } = body;

  if (!orderId || !status) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const validStatuses = ["pending", "first_payment_received", "second_payment_received", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  // Use $set to ensure the update works properly
  const order = await Order.findByIdAndUpdate(
    orderId,
    { 
      $set: { 
        status, 
        updatedAt: new Date() 
      }
    },
    { 
      new: true,
      runValidators: true // Ensure enum validation runs
    }
  );

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Convert to plain object to ensure all fields are included
  const orderObj = order.toObject();

  return NextResponse.json({ success: true, order: orderObj });
}


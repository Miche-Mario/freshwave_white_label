// /app/api/admin/stats/route.ts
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
  const serviceType = searchParams.get("serviceType"); // "simple", "full", or null for all
  const paymentMethod = searchParams.get("paymentMethod"); // "cash", "transfer", or null for all
  const paymentConfirmed = searchParams.get("paymentConfirmed"); // "true", "false", or null for all
  const status = searchParams.get("status"); // Order status filter

  // Build filter query
  const filter: any = {};
  
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      filter.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Include the whole end date
      filter.createdAt.$lte = end;
    }
  }

  if (serviceType && (serviceType === "simple" || serviceType === "full")) {
    filter.serviceType = serviceType;
  }

  if (paymentMethod && (paymentMethod === "cash" || paymentMethod === "transfer")) {
    filter.paymentMethod = paymentMethod;
  }

  if (paymentConfirmed !== null && paymentConfirmed !== undefined) {
    filter.paymentConfirmed = paymentConfirmed === "true";
  }

  if (status && ["pending", "first_payment_received", "second_payment_received", "delivered", "cancelled"].includes(status)) {
    filter.status = status;
  }

  // Ensure all orders have a status field (migration for old orders)
  await Order.updateMany(
    { status: { $exists: false } },
    { $set: { status: "pending", updatedAt: new Date() } }
  );

  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  
  // Ensure status is set for all orders
  const ordersWithStatus = orders.map(order => ({
    ...order,
    status: order.status || "pending"
  }));

  // Calculate statistics
  // Exclude cancelled orders from active statistics
  const activeOrders = ordersWithStatus.filter(o => o.status !== "cancelled");
  const totalOrders = ordersWithStatus.length; // Total including cancelled
  const activeOrdersCount = activeOrders.length; // Active orders only
  
  // Calculate revenue excluding cancelled orders
  const totalRevenue = activeOrders.reduce((sum, order) => {
    return sum + (order.discountedPrice || order.originalPrice || 0);
  }, 0);
  
  const averageOrderValue = activeOrdersCount > 0 ? Math.round(totalRevenue / activeOrdersCount) : 0;

  // Breakdown by service type (excluding cancelled)
  const simpleOrders = activeOrders.filter(o => o.serviceType === "simple").length;
  const fullOrders = activeOrders.filter(o => o.serviceType === "full").length;
  const simpleRevenue = activeOrders
    .filter(o => o.serviceType === "simple")
    .reduce((sum, order) => sum + (order.discountedPrice || order.originalPrice || 0), 0);
  const fullRevenue = activeOrders
    .filter(o => o.serviceType === "full")
    .reduce((sum, order) => sum + (order.discountedPrice || order.originalPrice || 0), 0);

  // Breakdown by payment method (excluding cancelled)
  const cashOrders = activeOrders.filter(o => o.paymentMethod === "cash").length;
  const transferOrders = activeOrders.filter(o => o.paymentMethod === "transfer").length;
  const cashRevenue = activeOrders
    .filter(o => o.paymentMethod === "cash")
    .reduce((sum, order) => sum + (order.discountedPrice || order.originalPrice || 0), 0);
  const transferRevenue = activeOrders
    .filter(o => o.paymentMethod === "transfer")
    .reduce((sum, order) => sum + (order.discountedPrice || order.originalPrice || 0), 0);

  // Payment confirmed status
  const confirmedPayments = ordersWithStatus.filter(o => o.paymentConfirmed === true).length;
  const pendingPayments = ordersWithStatus.filter(o => o.paymentMethod === "transfer" && !o.paymentConfirmed).length;

  // Discounts applied (excluding cancelled)
  const ordersWithDiscount = activeOrders.filter(o => o.promotionCode && o.discountPercentage > 0).length;
  const totalDiscounts = activeOrders.reduce((sum, order) => {
    if (order.originalPrice && order.discountedPrice) {
      return sum + (order.originalPrice - order.discountedPrice);
    }
    return sum;
  }, 0);

  // Status breakdown (all orders including cancelled)
  const statusCounts = {
    pending: ordersWithStatus.filter(o => (o.status || "pending") === "pending").length,
    first_payment_received: ordersWithStatus.filter(o => o.status === "first_payment_received").length,
    second_payment_received: ordersWithStatus.filter(o => o.status === "second_payment_received").length,
    delivered: ordersWithStatus.filter(o => o.status === "delivered").length,
    cancelled: ordersWithStatus.filter(o => o.status === "cancelled").length
  };

  // Revenue by day (for chart) - excluding cancelled orders
  const revenueByDay: { [key: string]: number } = {};
  activeOrders.forEach(order => {
    const date = new Date(order.createdAt).toISOString().split('T')[0];
    const revenue = order.discountedPrice || order.originalPrice || 0;
    revenueByDay[date] = (revenueByDay[date] || 0) + revenue;
  });

  const dailyRevenue = Object.entries(revenueByDay)
    .map(([date, revenue]) => ({ date, revenue }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return NextResponse.json({
    stats: {
      totalOrders,
      totalRevenue,
      averageOrderValue,
      simpleOrders,
      fullOrders,
      simpleRevenue,
      fullRevenue,
      cashOrders,
      transferOrders,
      cashRevenue,
      transferRevenue,
      confirmedPayments,
      pendingPayments,
      ordersWithDiscount,
      totalDiscounts,
      statusCounts
    },
    dailyRevenue,
    orders: ordersWithStatus.slice(0, 50) // Return first 50 orders for preview
  });
}


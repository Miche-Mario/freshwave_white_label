// /app/api/orders/create/route.ts
import connect from "@/lib/mongoose";
import Order from "@/models/Order";
import Slot from "@/models/Slot";
import Pricing from "@/models/Pricing";
import PromotionCode from "@/models/PromotionCode";
import { sendOrderNotificationEmail } from "@/lib/email";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  await connect();
  const body = await req.json();

  const {
    phonePrimary,
    phoneSecondary,
    address,
    serviceType,
    slotId,
    paymentMethod,
    paymentConfirmed, // boolean, when transfer and user ticks "j'ai payé la moitié"
    accountName, // Nom sur le compte bancaire (pour virement)
    promotionCode
  } = body;

  // Basic validation
  if (!phonePrimary || !address || !serviceType || !slotId || !paymentMethod) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // For transfer, accountName is required
  if (paymentMethod === "transfer" && !accountName) {
    return NextResponse.json({ error: "Account name is required for bank transfer" }, { status: 400 });
  }

  // Check slot availability
  const slot = await Slot.findById(slotId);
  if (!slot || !slot.isAvailable) {
    return NextResponse.json({ error: "Slot not available" }, { status: 400 });
  }

  // Get pricing from database
  const pricing = await Pricing.findOne({ serviceType });
  if (!pricing) {
    return NextResponse.json({ error: "Pricing not found for service type" }, { status: 500 });
  }

  let originalPrice = pricing.price;
  let discountPercentage = 0;
  let promotionCodeUsed = null;

  // Validate and apply promotion code if provided
  if (promotionCode) {
    const promoCode = await PromotionCode.findOne({ 
      code: promotionCode.toUpperCase(), 
      isActive: true 
    });
    if (promoCode) {
      discountPercentage = promoCode.discountPercentage;
      promotionCodeUsed = promoCode.code;
    }
  }

  // Calculate discounted price
  const discountedPrice = Math.round(originalPrice * (1 - discountPercentage / 100));

  // Create order
  const order = new Order({
    phonePrimary,
    phoneSecondary,
    address,
    serviceType,
    slotId,
    paymentMethod,
    paymentConfirmed: paymentMethod === "transfer" ? !!paymentConfirmed : false,
    accountName: paymentMethod === "transfer" ? accountName : undefined,
    promotionCode: promotionCodeUsed,
    discountPercentage,
    originalPrice,
    discountedPrice
  });

  await order.save();

  // Send email notification to admin (don't block on email errors)
  try {
    // Format slot date for email (YYYY-MM-DD to French format)
    const slotDateObj = slot.date ? new Date(slot.date) : new Date();
    const slotDate = slotDateObj.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    
    const slotTime = slot.startTime && slot.endTime 
      ? `${slot.startTime} - ${slot.endTime}`
      : "Non spécifié";
    
    await sendOrderNotificationEmail({
      orderId: String(order._id),
      phonePrimary,
      phoneSecondary: phoneSecondary || undefined,
      address,
      serviceType,
      slotDate,
      slotTime,
      paymentMethod,
      paymentConfirmed: paymentMethod === "transfer" ? !!paymentConfirmed : false,
      accountName: paymentMethod === "transfer" ? accountName : undefined,
      promotionCode: promotionCodeUsed || undefined,
      discountPercentage,
      originalPrice,
      discountedPrice,
    });
  } catch (emailError: any) {
    console.error("Failed to send email notification:", emailError.message);
    // Continue even if email fails
  }

  // Optionally mark slot as unavailable (if you want to reserve)
  // slot.isAvailable = false;
  // await slot.save();

  return NextResponse.json({ 
    success: true, 
    orderId: order._id,
    originalPrice,
    discountedPrice,
    discountPercentage
  });
}


// /app/api/promotion-codes/validate/route.ts
import connect from "@/lib/mongoose";
import PromotionCode from "@/models/PromotionCode";
import { NextResponse } from "next/server";

// POST - Validate a promotion code
export async function POST(req: Request) {
  await connect();
  const { code } = await req.json();

  if (!code) {
    return NextResponse.json({ error: "Code is required" }, { status: 400 });
  }

  const promoCode = await PromotionCode.findOne({ 
    code: code.toUpperCase(), 
    isActive: true 
  });

  if (!promoCode) {
    return NextResponse.json({ error: "Code invalide ou inactif" }, { status: 404 });
  }

  return NextResponse.json({ 
    valid: true, 
    discountPercentage: promoCode.discountPercentage 
  });
}


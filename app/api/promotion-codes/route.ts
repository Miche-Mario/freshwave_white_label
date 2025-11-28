// /app/api/promotion-codes/route.ts
import connect from "@/lib/mongoose";
import PromotionCode from "@/models/PromotionCode";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth";

// GET - Get all promotion codes (public for validation, admin for management)
export async function GET(req: Request) {
  await connect();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const isAdmin = token ? (() => { try { verifyJwt(token); return true; } catch { return false; } })() : false;
  
  // If admin, return all codes. Otherwise, only active ones
  const codes = isAdmin 
    ? await PromotionCode.find().sort({ createdAt: -1 }).lean()
    : await PromotionCode.find({ isActive: true }).lean();
  
  return NextResponse.json({ codes });
}

// POST - Create promotion code (admin only)
export async function POST(req: Request) {
  await connect();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    verifyJwt(token);
  } catch (e) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { action, code: codeData } = body; // action: create/update/toggle/delete

  if (action === "create") {
    const { code, discountPercentage } = codeData;
    if (!code || discountPercentage === undefined) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    if (discountPercentage < 0 || discountPercentage > 100) {
      return NextResponse.json({ error: "Discount must be between 0 and 100" }, { status: 400 });
    }

    try {
      const promoCode = new PromotionCode({
        code: code.toUpperCase(),
        discountPercentage,
        isActive: true
      });
      await promoCode.save();
      return NextResponse.json({ success: true, code: promoCode });
    } catch (error: any) {
      if (error.code === 11000) {
        return NextResponse.json({ error: "Code already exists" }, { status: 400 });
      }
      throw error;
    }
  }

  if (action === "update") {
    const code = await PromotionCode.findById(codeData.id);
    if (!code) return NextResponse.json({ error: "not found" }, { status: 404 });
    
    if (codeData.discountPercentage !== undefined) {
      if (codeData.discountPercentage < 0 || codeData.discountPercentage > 100) {
        return NextResponse.json({ error: "Discount must be between 0 and 100" }, { status: 400 });
      }
      code.discountPercentage = codeData.discountPercentage;
    }
    code.updatedAt = new Date();
    await code.save();
    return NextResponse.json({ success: true, code });
  }

  if (action === "toggle") {
    const code = await PromotionCode.findById(codeData.id);
    if (!code) return NextResponse.json({ error: "not found" }, { status: 404 });
    code.isActive = !code.isActive;
    code.updatedAt = new Date();
    await code.save();
    return NextResponse.json({ success: true, code });
  }

  if (action === "delete") {
    const code = await PromotionCode.findByIdAndDelete(codeData.id);
    if (!code) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "invalid action" }, { status: 400 });
}


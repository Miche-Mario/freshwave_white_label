// /app/api/pricing/route.ts
import connect from "@/lib/mongoose";
import Pricing from "@/models/Pricing";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth";

// GET - Get all pricing (public for command page, admin for management)
export async function GET(req: Request) {
  await connect();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const isAdmin = token ? (() => { try { verifyJwt(token); return true; } catch { return false; } })() : false;
  
  const pricings = await Pricing.find().lean();
  return NextResponse.json({ pricings });
}

// POST - Create or update pricing (admin only)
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
  const { serviceType, price, oldPrice } = body;

  if (!serviceType || price === undefined || oldPrice === undefined) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const pricing = await Pricing.findOneAndUpdate(
    { serviceType },
    { serviceType, price, oldPrice, updatedAt: new Date() },
    { upsert: true, new: true }
  );

  return NextResponse.json({ success: true, pricing });
}


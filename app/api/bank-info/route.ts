// /app/api/bank-info/route.ts
import connect from "@/lib/mongoose";
import BankInfo, { getBankInfo } from "@/models/BankInfo";
import { verifyJwt } from "@/lib/auth";
import { NextResponse } from "next/server";

// GET - Public route to get bank info
export async function GET() {
  await connect();
  const bankInfo = await getBankInfo();
  return NextResponse.json({ 
    bankNumber: bankInfo.bankNumber, 
    bankName: bankInfo.bankName 
  });
}

// PUT - Admin route to update bank info
export async function PUT(req: Request) {
  await connect();
  
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    verifyJwt(authHeader.split(" ")[1]);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { bankNumber, bankName } = body;

  if (!bankNumber || !bankName) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  let bankInfo = await BankInfo.findOne();
  if (bankInfo) {
    bankInfo.bankNumber = bankNumber;
    bankInfo.bankName = bankName;
    bankInfo.updatedAt = new Date();
    await bankInfo.save();
  } else {
    bankInfo = await BankInfo.create({ bankNumber, bankName });
  }

  return NextResponse.json({ 
    success: true,
    bankNumber: bankInfo.bankNumber, 
    bankName: bankInfo.bankName 
  });
}


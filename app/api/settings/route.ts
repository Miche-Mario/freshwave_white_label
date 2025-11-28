// /app/api/settings/route.ts
import connect from "@/lib/mongoose";
import Settings, { getSettings } from "@/models/Settings";
import { verifyJwt } from "@/lib/auth";
import { NextResponse } from "next/server";

// GET - Public route to get settings (for frontend display)
export async function GET() {
  await connect();
  const settings = await getSettings();
  return NextResponse.json({ 
    currencySymbol: settings.currencySymbol,
    currencyName: settings.currencyName,
    companyName: settings.companyName,
    defaultPhoneCountryCode: settings.defaultPhoneCountryCode,
    defaultPhoneCountryFlag: settings.defaultPhoneCountryFlag
  });
}

// PUT - Admin route to update settings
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
  const { currencySymbol, currencyName, companyName, defaultPhoneCountryCode, defaultPhoneCountryFlag } = body;

  if (!currencySymbol || !currencyName || !companyName || !defaultPhoneCountryCode || !defaultPhoneCountryFlag) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  let settings = await Settings.findOne();
  if (settings) {
    settings.currencySymbol = currencySymbol;
    settings.currencyName = currencyName;
    settings.companyName = companyName;
    settings.defaultPhoneCountryCode = defaultPhoneCountryCode;
    settings.defaultPhoneCountryFlag = defaultPhoneCountryFlag;
    settings.updatedAt = new Date();
    await settings.save();
  } else {
    settings = await Settings.create({ 
      currencySymbol, 
      currencyName, 
      companyName,
      defaultPhoneCountryCode,
      defaultPhoneCountryFlag
    });
  }

  return NextResponse.json({ 
    success: true,
    currencySymbol: settings.currencySymbol,
    currencyName: settings.currencyName,
    companyName: settings.companyName,
    defaultPhoneCountryCode: settings.defaultPhoneCountryCode,
    defaultPhoneCountryFlag: settings.defaultPhoneCountryFlag
  });
}


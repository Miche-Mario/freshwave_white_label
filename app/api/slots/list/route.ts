// /app/api/slots/list/route.ts
import connect from "@/lib/mongoose";
import Slot from "@/models/Slot";
import { NextResponse } from "next/server";

export async function GET() {
  await connect();
  const slots = await Slot.find().sort({ date: 1, startTime: 1 }).lean();
  // Backward compatibility: add 'time' field for old code that might still use it
  const slotsWithTime = slots.map(slot => ({
    ...slot,
    time: (slot as any).startTime || (slot as any).time // Support both old and new format
  }));
  return NextResponse.json({ slots: slotsWithTime });
}


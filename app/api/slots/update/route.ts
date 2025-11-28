// /app/api/slots/update/route.ts
import connect from "@/lib/mongoose";
import Slot from "@/models/Slot";
import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth";

// Helper function to add 1 hour to a time string (HH:MM format)
function addOneHour(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const newHours = (hours + 1) % 24;
  return `${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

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
  const { action, slot } = body; // action: create/update/toggle; slot: {id?, date, startTime, endTime, isAvailable}

  if (action === "create") {
    const startTime = slot.startTime || slot.time; // Support both old 'time' and new 'startTime'
    // Use provided endTime, or calculate if not provided (backward compatibility)
    const endTime = slot.endTime || (startTime ? addOneHour(startTime) : null);
    if (!startTime || !endTime) {
      return NextResponse.json({ error: "startTime and endTime are required" }, { status: 400 });
    }
    if (endTime <= startTime) {
      return NextResponse.json({ error: "endTime must be greater than startTime" }, { status: 400 });
    }
    const s = new Slot({ 
      date: slot.date, 
      startTime, 
      endTime,
      isAvailable: slot.isAvailable ?? true 
    });
    await s.save();
    return NextResponse.json({ success: true, slot: s });
  }

  if (action === "update") {
    const s = await Slot.findById(slot.id);
    if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });
    s.date = slot.date ?? s.date;
    if (slot.startTime) {
      s.startTime = slot.startTime;
    }
    if (slot.endTime) {
      s.endTime = slot.endTime;
    }
    // Validate if both are set
    if (s.startTime && s.endTime && s.endTime <= s.startTime) {
      return NextResponse.json({ error: "endTime must be greater than startTime" }, { status: 400 });
    }
    s.isAvailable = typeof slot.isAvailable === "boolean" ? slot.isAvailable : s.isAvailable;
    await s.save();
    return NextResponse.json({ success: true, slot: s });
  }

  if (action === "toggle") {
    const s = await Slot.findById(slot.id);
    if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });
    s.isAvailable = !s.isAvailable;
    await s.save();
    return NextResponse.json({ success: true, slot: s });
  }

  if (action === "delete") {
    const s = await Slot.findByIdAndDelete(slot.id);
    if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "invalid action" }, { status: 400 });
}


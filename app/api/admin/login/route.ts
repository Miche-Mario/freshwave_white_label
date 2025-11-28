// /app/api/admin/login/route.ts
import connect from "@/lib/mongoose";
import Admin from "@/models/Admin";
import { NextResponse } from "next/server";
import { comparePassword, signJwt, hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  // Check if MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is not defined in environment variables");
    return NextResponse.json(
      { error: "MONGODB_URI is not configured. Please create a .env.local file with your MongoDB connection string." },
      { status: 500 }
    );
  }

  try {
    await connect();
  } catch (error: any) {
    console.error("MongoDB connection error:", error.message || error);
    return NextResponse.json(
      { error: error.message || "Database connection failed. Please check MONGODB_URI in .env.local and restart the server." },
      { status: 500 }
    );
  }

  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Try to find admin; if not exist and matches ADMIN_EMAIL/ADMIN_PASSWORD env, auto-create (first-run convenience)
    let admin = await Admin.findOne({ email });

    if (!admin) {
      // Auto-create admin account on first login if credentials match env variables
      if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        const pwdHash = await hashPassword(password);
        admin = new Admin({ email, passwordHash: pwdHash });
        await admin.save();
        console.log("✅ Admin account created successfully for:", email);
      } else {
        return NextResponse.json({ 
          error: "Invalid credentials. If this is your first login, make sure you're using the ADMIN_EMAIL and ADMIN_PASSWORD from your .env.local file." 
        }, { status: 401 });
      }
    } else {
      const ok = await comparePassword(password, admin.passwordHash);
      if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signJwt({ adminId: admin._id, email: admin.email });
    return NextResponse.json({ success: true, token });
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred during login" },
      { status: 500 }
    );
  }
}


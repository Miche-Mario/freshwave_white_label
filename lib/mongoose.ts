// /lib/mongoose.ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local");
}

declare global {
  // allow global mongoose connection caching in dev
  var mongooseClient: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

const connect = async (): Promise<typeof mongoose> => {
  if (global.mongooseClient?.conn) {
    return global.mongooseClient.conn;
  }

  if (!global.mongooseClient?.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4, // Force IPv4, skip trying IPv6
    };

    global.mongooseClient = {
      conn: null,
      promise: mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
        console.log("✅ MongoDB connected successfully");
        return mongoose;
      }).catch((error) => {
        console.error("❌ MongoDB connection error:", error.message);
        throw error;
      }),
    };
  }

  try {
    global.mongooseClient.conn = await global.mongooseClient.promise;
  } catch (e: any) {
    global.mongooseClient.promise = null;
    const errorMessage = e?.message || "Unknown MongoDB connection error";
    console.error("❌ MongoDB connection failed:", errorMessage);
    throw new Error(`MongoDB connection failed: ${errorMessage}. Please verify your MONGODB_URI in .env.local`);
  }

  if (!global.mongooseClient.conn) {
    throw new Error("MongoDB connection failed: connection is null");
  }

  return global.mongooseClient.conn;
};

export default connect;


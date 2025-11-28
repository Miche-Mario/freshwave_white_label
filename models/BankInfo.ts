// /models/BankInfo.ts
import mongoose from "mongoose";

// Delete model from cache if it exists to ensure schema changes are applied
if (mongoose.models.BankInfo) {
  delete mongoose.models.BankInfo;
}

const BankInfoSchema = new mongoose.Schema({
  bankNumber: { type: String, required: true },
  bankName: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now }
});

const BankInfo = mongoose.model("BankInfo", BankInfoSchema);

// Helper function to get or create bank info
export async function getBankInfo() {
  let bankInfo = await BankInfo.findOne();
  if (!bankInfo) {
    bankInfo = await BankInfo.create({
      bankNumber: process.env.BANK_NUMBER || process.env.NEXT_PUBLIC_BANK_NUMBER || "+79205868497",
      bankName: process.env.BANK_NAME || "Tinkoff",
      updatedAt: new Date()
    });
  }
  return bankInfo;
}

export default BankInfo;


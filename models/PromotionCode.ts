// /models/PromotionCode.ts
import mongoose from "mongoose";

const PromotionCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  discountPercentage: { type: Number, required: true, min: 0, max: 100 }, // Pourcentage de réduction (0-100)
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Force delete old model from cache if it exists
if (mongoose.models.PromotionCode) {
  delete mongoose.models.PromotionCode;
}

export default mongoose.model("PromotionCode", PromotionCodeSchema);


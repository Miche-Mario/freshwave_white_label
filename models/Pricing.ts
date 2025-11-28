// /models/Pricing.ts
import mongoose from "mongoose";

const PricingSchema = new mongoose.Schema({
  serviceType: { type: String, enum: ["simple", "full"], required: true, unique: true },
  price: { type: Number, required: true }, // Prix actuel
  oldPrice: { type: Number, required: true }, // Ancien prix (pour affichage)
  updatedAt: { type: Date, default: Date.now }
});

// Force delete old model from cache if it exists
if (mongoose.models.Pricing) {
  delete mongoose.models.Pricing;
}

export default mongoose.model("Pricing", PricingSchema);


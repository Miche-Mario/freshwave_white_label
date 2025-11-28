// /models/Slot.ts
import mongoose from "mongoose";

const SlotSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD
  startTime: { type: String, required: true }, // "09:00" - heure de début du créneau
  endTime: { type: String, required: true }, // "11:00" - heure de fin du créneau
  isAvailable: { type: Boolean, default: true }
}, {
  // Remove old 'time' field validation if it exists in cache
  strict: true
});

// Force delete old model from cache if it exists with old schema
if (mongoose.models.Slot) {
  delete mongoose.models.Slot;
}

export default mongoose.model("Slot", SlotSchema);


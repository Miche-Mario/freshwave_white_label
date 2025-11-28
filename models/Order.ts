// /models/Order.ts
import mongoose from "mongoose";

// Delete model from cache if it exists to ensure schema changes are applied
if (mongoose.models.Order) {
  delete mongoose.models.Order;
}

const OrderSchema = new mongoose.Schema({
  phonePrimary: { type: String, required: true },
  phoneSecondary: { type: String },
  address: { type: String, required: true },
  serviceType: { type: String, enum: ["simple", "full"], required: true },
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
  paymentMethod: { type: String, enum: ["cash", "transfer"], required: true },
  paymentConfirmed: { type: Boolean, default: false }, // true si demi-paiement confirmé
  accountName: { type: String }, // Nom sur le compte bancaire (pour virement)
  promotionCode: { type: String }, // Code promo utilisé
  discountPercentage: { type: Number, default: 0 }, // Pourcentage de réduction appliqué
  originalPrice: { type: Number, required: true }, // Prix original
  discountedPrice: { type: Number, required: true }, // Prix après réduction
  status: { 
    type: String, 
    enum: ["pending", "first_payment_received", "second_payment_received", "delivered", "cancelled"],
    default: "pending"
  }, // Statut de la commande
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  strict: true // Ensure only defined fields are saved
});

// Pre-save middleware to set default status for old orders without status
OrderSchema.pre('save', function(next) {
  if (!this.status) {
    this.status = "pending";
  }
  this.updatedAt = new Date();
  next();
});

// Pre-update middleware to ensure status is set and updatedAt is updated
OrderSchema.pre(['updateOne', 'findOneAndUpdate', 'updateMany'], function(next) {
  const update = this.getUpdate() as any;
  if (update && !update.$set) {
    update.$set = {};
  }
  if (update && !update.$set.updatedAt) {
    (update.$set || update).updatedAt = new Date();
  }
  next();
});

export default mongoose.model("Order", OrderSchema);


// /models/Settings.ts
import mongoose from "mongoose";

// Delete model from cache if it exists to ensure schema changes are applied
if (mongoose.models.Settings) {
  delete mongoose.models.Settings;
}

const SettingsSchema = new mongoose.Schema({
  currencySymbol: { type: String, default: "₽", required: true },
  currencyName: { type: String, default: "Rouble", required: true },
  companyName: { type: String, default: "FreshWave", required: true },
  defaultPhoneCountryCode: { type: String, default: "+33", required: true },
  defaultPhoneCountryFlag: { type: String, default: "🇫🇷", required: true },
  updatedAt: { type: Date, default: Date.now }
}, {
  // Only one settings document should exist
  collection: "settings"
});

const Settings = mongoose.model("Settings", SettingsSchema);

// Helper function to get or create settings
export async function getSettings() {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({
      currencySymbol: process.env.CURRENCY_SYMBOL || "₽",
      currencyName: process.env.CURRENCY_NAME || "Rouble",
      companyName: process.env.COMPANY_NAME || "FreshWave",
      defaultPhoneCountryCode: process.env.DEFAULT_PHONE_COUNTRY_CODE || "+33",
      defaultPhoneCountryFlag: process.env.DEFAULT_PHONE_COUNTRY_FLAG || "🇫🇷",
      updatedAt: new Date()
    });
  }
  return settings;
}

export default Settings;


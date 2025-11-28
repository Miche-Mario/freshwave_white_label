// /lib/email.ts
import nodemailer from "nodemailer";
import connect from "./mongoose";
import { getSettings } from "@/models/Settings";
import { formatPriceServer } from "./format";

const emailConfig = {
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === "true" || false,
  auth: {
    user: process.env.EMAIL_USER || process.env.ADMIN_EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
};

// Create transporter
const transporter = nodemailer.createTransport(emailConfig);

export async function sendOrderNotificationEmail(orderData: {
  orderId: string;
  phonePrimary: string;
  phoneSecondary?: string;
  address: string;
  serviceType: string;
  slotDate: string;
  slotTime: string;
  paymentMethod: string;
  paymentConfirmed: boolean;
  accountName?: string;
  promotionCode?: string;
  discountPercentage: number;
  originalPrice: number;
  discountedPrice: number;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error("ADMIN_EMAIL not configured, skipping email notification");
    return;
  }

  if (!emailConfig.auth.pass) {
    console.error("EMAIL_PASSWORD not configured, skipping email notification");
    return;
  }

  const {
    orderId,
    phonePrimary,
    phoneSecondary,
    address,
    serviceType,
    slotDate,
    slotTime,
    paymentMethod,
    paymentConfirmed,
    accountName,
    promotionCode,
    discountPercentage,
    originalPrice,
    discountedPrice,
  } = orderData;

  const serviceTypeLabel = serviceType === "simple" ? "Simple wash" : "Wash + Ironing";
  const paymentMethodLabel = paymentMethod === "cash" ? "Cash" : "Bank transfer";
  const halfAmount = Math.ceil(discountedPrice / 2);

  // Get settings for currency and company name
  await connect();
  const settings = await getSettings();
  const currencySymbol = settings.currencySymbol || "₽";
  const companyName = settings.companyName || "FreshWave";
  const emailFrom = process.env.EMAIL_FROM || `${companyName} <${emailConfig.auth.user}>`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #4e75ff; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
    .order-info { background: white; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #4e75ff; }
    .order-id { font-size: 24px; font-weight: bold; color: #4e75ff; margin: 10px 0; }
    .info-row { margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .info-label { font-weight: bold; color: #0a1653; }
    .price-section { background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
    .original-price { text-decoration: line-through; color: #9ca3af; }
    .discounted-price { font-size: 24px; font-weight: bold; color: #52c41a; }
    .discount-badge { background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .alert { padding: 12px; border-radius: 8px; margin: 15px 0; }
    .alert-warning { background: #fef3c7; border-left: 4px solid #f59e0b; }
    .alert-success { background: #d1fae5; border-left: 4px solid #10b981; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🆕 New order ${companyName}</h1>
    </div>
    <div class="content">
      <div class="order-info">
        <div class="order-id">Order #${orderId}</div>
        <div style="color: #6b7280; font-size: 14px;">${new Date().toLocaleString("en-US", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })}</div>
      </div>

      <div class="info-row">
        <span class="info-label">Service type:</span>
        <span style="color: ${serviceType === "simple" ? "#3b82f6" : "#9333ea"}; font-weight: bold;">
          ${serviceTypeLabel}
        </span>
      </div>

      <div class="info-row">
        <span class="info-label">Primary phone:</span>
        ${phonePrimary}
      </div>

      ${phoneSecondary ? `
      <div class="info-row">
        <span class="info-label">Secondary phone:</span>
        ${phoneSecondary}
      </div>
      ` : ""}

      <div class="info-row">
        <span class="info-label">Address:</span>
        ${address}
      </div>

      <div class="info-row">
        <span class="info-label">Slot date:</span>
        ${slotDate}
      </div>

      <div class="info-row">
        <span class="info-label">Slot time:</span>
        ${slotTime}
      </div>

      <div class="info-row">
        <span class="info-label">Payment method:</span>
        ${paymentMethodLabel}
        ${paymentMethod === "transfer" && paymentConfirmed ? 
          '<span style="color: #10b981; margin-left: 8px;">✓ Payment confirmed</span>' : 
          paymentMethod === "transfer" ? 
          '<span style="color: #f59e0b; margin-left: 8px;">⏳ Payment pending</span>' : 
          ''}
      </div>

      ${paymentMethod === "transfer" && accountName ? `
      <div class="info-row">
        <span class="info-label">Name on account:</span>
        ${accountName}
      </div>
      ` : ""}

      ${promotionCode && discountPercentage > 0 ? `
      <div class="info-row">
        <span class="info-label">Promo code:</span>
        <span class="discount-badge">${promotionCode} (-${discountPercentage}%)</span>
      </div>
      ` : ""}

      <div class="price-section">
        <div style="margin-bottom: 10px;">
          <span class="info-label">Total amount:</span>
        </div>
        ${promotionCode && discountPercentage > 0 ? `
        <div style="margin-bottom: 5px;">
          <span class="original-price">${formatPriceServer(originalPrice, currencySymbol)}</span>
        </div>
        <div class="discounted-price">${formatPriceServer(discountedPrice, currencySymbol)}</div>
        <div style="color: #10b981; font-size: 14px; margin-top: 5px;">
          Discount: ${formatPriceServer(originalPrice - discountedPrice, currencySymbol)}
        </div>
        ` : `
        <div class="discounted-price">${formatPriceServer(discountedPrice, currencySymbol)}</div>
        `}
        <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e5e7eb;">
          <span class="info-label">To pay now (50%):</span>
          <span style="font-size: 20px; font-weight: bold; color: #4e75ff;">${formatPriceServer(halfAmount, currencySymbol)}</span>
        </div>
      </div>

      ${paymentMethod === "transfer" && !paymentConfirmed ? `
      <div class="alert alert-warning">
        ⚠️ <strong>Action required:</strong> This order requires confirmation of the first payment installment (${formatPriceServer(halfAmount, currencySymbol)}).
      </div>
      ` : ""}

      <div class="alert alert-success">
        ✅ This order status: <strong>Pending</strong>
      </div>

      <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
        ${companyName} - Professional cleaning service<br>
        Log in to the admin dashboard to manage this order
      </div>
    </div>
  </div>
</body>
</html>
  `;

  const textContent = `
🆕 New order ${companyName}

Order #${orderId}
Date: ${new Date().toLocaleString("en-US")}

Order details:
- Service type: ${serviceTypeLabel}
- Primary phone: ${phonePrimary}
${phoneSecondary ? `- Secondary phone: ${phoneSecondary}` : ""}
- Address: ${address}
- Slot date: ${slotDate}
- Slot time: ${slotTime}
- Payment method: ${paymentMethodLabel}
${paymentMethod === "transfer" && accountName ? `- Name on account: ${accountName}` : ""}
${promotionCode && discountPercentage > 0 ? `- Promo code: ${promotionCode} (-${discountPercentage}%)` : ""}

Amount:
${promotionCode && discountPercentage > 0 ? `- Original price: ${formatPriceServer(originalPrice, currencySymbol)}` : ""}
${promotionCode && discountPercentage > 0 ? `- Discount: ${formatPriceServer(originalPrice - discountedPrice, currencySymbol)}` : ""}
- Total amount: ${formatPriceServer(discountedPrice, currencySymbol)}
- To pay now (50%): ${formatPriceServer(halfAmount, currencySymbol)}

${paymentMethod === "transfer" && !paymentConfirmed ? `⚠️ Action required: Confirmation of first payment installment (${formatPriceServer(halfAmount, currencySymbol)}) pending.` : ""}

Status: Pending
  `;

  try {
    await transporter.sendMail({
      from: emailFrom,
      to: adminEmail,
      subject: `🆕 New order ${companyName} - #${orderId}`,
      html: htmlContent,
      text: textContent,
    });
    console.log(`✅ Email de notification envoyé pour la commande ${orderId}`);
  } catch (error: any) {
    console.error("❌ Erreur lors de l'envoi de l'email:", error.message);
    // Ne pas faire échouer la création de commande si l'email échoue
  }
}


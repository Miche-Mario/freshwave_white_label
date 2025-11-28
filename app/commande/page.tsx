// /app/commande/page.tsx
"use client";
import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Select, DatePicker, ConfigProvider, Input, Button } from "antd";
import { CopyOutlined, CheckOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import enUS from "antd/locale/en_US";
import "dayjs/locale/en";
import { formatPriceSync, getCurrencySymbol } from "@/lib/format";

export default function CommandePage() {
  const [slots, setSlots] = useState<any[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [pricings, setPricings] = useState<any[]>([]);
  const [loadingPricings, setLoadingPricings] = useState(true);
  const [bankInfo, setBankInfo] = useState<{
    bankNumber: string;
    bankName: string;
  } | null>(null);
  const [currencySymbol, setCurrencySymbol] = useState("₽");
  const [defaultPhoneCountryCode, setDefaultPhoneCountryCode] = useState("+33");
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  const [phonePrimary, setPhonePrimary] = useState("");
  const [phoneSecondary, setPhoneSecondary] = useState("");
  const [address, setAddress] = useState("");
  const [serviceType, setServiceType] = useState<"simple" | "full">("simple");
  const [slotId, setSlotId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">(
    "cash"
  );
  const [accountName, setAccountName] = useState("");
  const [hasPromoCode, setHasPromoCode] = useState<boolean | null>(null);
  const [promotionCode, setPromotionCode] = useState("");
  const [validPromoCode, setValidPromoCode] = useState<any | null>(null);
  const [promoCodeError, setPromoCodeError] = useState("");
  const [transferConfirmed, setTransferConfirmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("freshwave_user_data");
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        // Remove any country code prefix from saved phone number
        if (data.phonePrimary) {
          // Remove common country codes (+7, +33, +1, etc.)
          const cleaned = data.phonePrimary.replace(/^\+\d{1,3}\s?/, "");
          setPhonePrimary(cleaned);
        }
        if (data.phoneSecondary) setPhoneSecondary(data.phoneSecondary);
        if (data.address) setAddress(data.address);
        if (data.accountName) setAccountName(data.accountName);
      } catch (e) {
        console.error("Error loading saved data:", e);
      }
    }

    fetch("/api/slots/list")
      .then((r) => r.json())
      .then((data) => {
        setSlots(data.slots || []);
        setLoadingSlots(false);
      })
      .catch(() => {
        setSlots([]);
        setLoadingSlots(false);
      });

    fetch("/api/pricing")
      .then((r) => r.json())
      .then((data) => {
        setPricings(data.pricings || []);
        setLoadingPricings(false);
      })
      .catch(() => {
        setPricings([]);
        setLoadingPricings(false);
      });

    fetch("/api/bank-info")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch bank info");
        return r.json();
      })
      .then((data) => {
        if (data && data.bankNumber && data.bankName) {
          setBankInfo({
            bankNumber: data.bankNumber,
            bankName: data.bankName,
          });
        } else {
          setBankInfo({
            bankNumber: process.env.NEXT_PUBLIC_BANK_NUMBER || "+79205868497",
            bankName: process.env.BANK_NAME || "Tinkoff",
          });
        }
      })
      .catch((err) => {
        console.error("Error loading bank info:", err);
        setBankInfo({
          bankNumber: process.env.NEXT_PUBLIC_BANK_NUMBER || "+79205868497",
          bankName: process.env.BANK_NAME || "Tinkoff",
        });
      });

    // Load settings for currency and phone country
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.currencySymbol) {
          setCurrencySymbol(data.currencySymbol);
        }
        if (data.defaultPhoneCountryCode) {
          setDefaultPhoneCountryCode(data.defaultPhoneCountryCode);
        }
      })
      .catch(() => {});
  }, []);

  // Save to localStorage whenever user data changes
  useEffect(() => {
    const userData = {
      phonePrimary: phonePrimary
        ? `${defaultPhoneCountryCode}${phonePrimary}`
        : "",
      phoneSecondary,
      address,
      accountName,
    };
    localStorage.setItem("freshwave_user_data", JSON.stringify(userData));
  }, [
    phonePrimary,
    phoneSecondary,
    address,
    accountName,
    defaultPhoneCountryCode,
  ]);

  // Get unique available dates from slots
  const availableDates = useMemo(() => {
    const dates = new Set<string>();
    slots
      .filter((s) => s.isAvailable)
      .forEach((slot) => {
        dates.add(slot.date);
      });
    return Array.from(dates).sort();
  }, [slots]);

  // Filter slots by selected date
  const availableSlotsForDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = selectedDate.format("YYYY-MM-DD");
    return slots
      .filter(
        (s) => s.isAvailable && s.date === dateStr && s.startTime && s.endTime
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [slots, selectedDate]);

  // Disable dates that don't have available slots
  const disabledDate = (current: Dayjs) => {
    if (!current || current.isBefore(dayjs(), "day")) return true;
    const dateStr = current.format("YYYY-MM-DD");
    return !availableDates.includes(dateStr);
  };

  // Get current pricing
  const currentPricing = useMemo(() => {
    const pricing = pricings.find((p: any) => p.serviceType === serviceType);
    return (
      pricing || {
        price: serviceType === "simple" ? 130 : 200,
        oldPrice: serviceType === "simple" ? 240 : 380,
      }
    );
  }, [pricings, serviceType]);

  // Calculate price with discount - apply discount in real-time when code is validated
  const originalPrice = currentPricing.price;
  const discountPercentage = validPromoCode?.discountPercentage || 0;
  const discountedPrice = validPromoCode
    ? Math.round(originalPrice * (1 - discountPercentage / 100))
    : originalPrice;
  const finalPrice = discountedPrice;
  const half = Math.ceil(finalPrice / 2);

  const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 0) return "";
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6)
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
    if (cleaned.length <= 8)
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(
        6
      )}`;
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(
      6,
      8
    )} ${cleaned.slice(8, 10)}`;
  };

  const handleDateChange = (date: Dayjs | null) => {
    setSelectedDate(date);
    setSlotId(""); // Reset slot selection when date changes
  };

  const validatePromoCode = async () => {
    if (!promotionCode) {
      setValidPromoCode(null);
      setPromoCodeError("");
      return;
    }

    try {
      const res = await fetch("/api/promotion-codes/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: promotionCode }),
      });
      const data = await res.json();
      if (data.valid) {
        setValidPromoCode(data);
        setPromoCodeError("");
      } else {
        setValidPromoCode(null);
        setPromoCodeError(data.error || "Code invalide");
      }
    } catch (e) {
      setValidPromoCode(null);
      setPromoCodeError("Erreur de validation");
    }
  };

  const copyBankNumber = async () => {
    if (bankInfo?.bankNumber) {
      try {
        await navigator.clipboard.writeText(bankInfo.bankNumber);
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
        }, 2000);
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    }
  };

  const submit = async () => {
    setError(null);
    const phonePrimaryWithPrefix = phonePrimary
      ? `${defaultPhoneCountryCode}${phonePrimary}`
      : "";
    if (!phonePrimary || !address || !slotId)
      return setError("Please fill in all required fields");

    if (paymentMethod === "transfer") {
      if (!accountName)
        return setError("Account name is required for bank transfer");
      if (!transferConfirmed)
        return setError("Please confirm that you have paid half the amount");
    }

    // Use the calculated price from validPromoCode
    if (hasPromoCode === true && !validPromoCode && promotionCode) {
      return setError("Please validate your promo code or remove it");
    }

    setSubmitting(true);
    const res = await fetch("/api/orders/create", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        phonePrimary: phonePrimaryWithPrefix,
        phoneSecondary,
        address,
        serviceType,
        slotId,
        paymentMethod,
        accountName: paymentMethod === "transfer" ? accountName : undefined,
        paymentConfirmed:
          paymentMethod === "transfer" ? transferConfirmed : false,
        promotionCode: validPromoCode ? promotionCode.toUpperCase() : null,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (data?.success) {
      setSuccess(String(data.orderId));
    } else {
      setError(data?.error || "Error");
    }
  };

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center mb-4">
            <Image
              src="/logos/freshwave-high-resolution-logo-transparent.png"
              alt="Logo"
              width={120}
              height={120}
              className="object-contain"
            />
          </div>
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-100">
            <div className="text-4xl mb-4">✅</div>
            <h1 className="text-2xl font-semibold text-[#0a1653] mb-4">
              Order received
            </h1>
            <p className="text-gray-600 mb-2">Order ID:</p>
            <p className="text-lg font-mono font-semibold text-[#4e75ff] mb-6">
              {success}
            </p>
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-600 mb-1">Total amount</p>
              {validPromoCode ? (
                <>
                  <p className="text-xl line-through text-gray-400">
                    {formatPriceSync(originalPrice, currencySymbol)}
                  </p>
                  <p className="text-2xl font-bold text-[#4e75ff]">
                    {formatPriceSync(finalPrice, currencySymbol)}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    {discountPercentage}% discount applied
                  </p>
                </>
              ) : (
                <p className="text-2xl font-bold text-[#0a1653]">
                  {formatPriceSync(originalPrice, currencySymbol)}
                </p>
              )}
              <p className="text-sm text-gray-500 mt-2">
                To pay now:{" "}
                <span className="font-semibold text-[#4e75ff]">
                  {formatPriceSync(half, currencySymbol)}
                </span>
              </p>
            </div>
            {paymentMethod === "transfer" && bankInfo && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-left">
                <p className="text-sm font-medium text-[#0a1653] mb-2">
                  Transfer to:
                </p>
                <p className="font-mono text-lg text-[#4e75ff]">
                  {bankInfo.bankNumber}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Bank: {bankInfo.bankName}
                </p>
              </div>
            )}
            <Link
              href="/"
              className="mt-6 inline-block px-6 py-3 bg-[#4e75ff] text-white rounded-lg hover:bg-[#3d5fe6] transition-colors"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <ConfigProvider
      locale={enUS}
      theme={{
        token: {
          colorPrimary: "#4e75ff",
          borderRadius: 8,
        },
      }}
    >
      <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-2xl w-full">
          {/* Header with Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-4">
              <Image
                src="/logos/freshwave-high-resolution-logo-transparent.png"
                alt="Logo"
                width={150}
                height={150}
                className="object-contain mx-auto"
              />
            </Link>
            <h1 className="text-3xl font-bold text-[#0a1653] mb-2">
              Place an order
            </h1>
            <p className="text-gray-600">Fill out the form below</p>
          </div>

          {/* Form */}
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-100 space-y-6">
            {/* Phone Numbers - On same line */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Phone Primary */}
              <div>
                <label className="block text-sm font-medium text-[#0a1653] mb-2">
                  Primary number <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 flex items-center gap-2 pointer-events-none z-10">
                    <span className="text-gray-500 font-medium">
                      {defaultPhoneCountryCode}
                    </span>
                  </div>
                  <input
                    type="tel"
                    value={formatPhoneNumber(phonePrimary)}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, ""); // Only numbers
                      // Adjust max length based on country code (most countries use 9-10 digits)
                      const maxLength =
                        defaultPhoneCountryCode === "+1" ? 10 : 10;
                      if (value.length <= maxLength) {
                        setPhonePrimary(value);
                      }
                    }}
                    placeholder="900 123 45 67"
                    className="w-full pl-16 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
                    maxLength={14}
                  />
                </div>
                {phonePrimary && (
                  <p className="mt-1 text-xs text-gray-500">
                    Full number: {defaultPhoneCountryCode}{" "}
                    {formatPhoneNumber(phonePrimary)}
                  </p>
                )}
              </div>

              {/* Phone Secondary */}
              <div>
                <label className="block text-sm font-medium text-[#0a1653] mb-2">
                  Secondary number{" "}
                  <span className="text-gray-400 text-xs">(optional)</span>
                </label>
                <input
                  type="tel"
                  value={phoneSecondary}
                  onChange={(e) => setPhoneSecondary(e.target.value)}
                  placeholder=""
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, number, building, apartment"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
              />
            </div>

            {/* Service Type and Payment Method - On same line */}
            <div className="grid md:grid-cols-2 gap-4 overflow-hidden">
              {/* Service Type */}
              <div className="min-w-0 overflow-hidden">
                <label className="block text-sm font-medium text-[#0a1653] mb-2">
                  Service type
                </label>
                <Select
                  value={serviceType}
                  onChange={(value) =>
                    setServiceType(value as "simple" | "full")
                  }
                  className="w-full"
                  size="large"
                  loading={loadingPricings}
                  style={{ width: "100%" }}
                  options={[
                    {
                      label: `Simple wash — ${formatPriceSync(
                        pricings.find((p: any) => p.serviceType === "simple")
                          ?.price || 130,
                        currencySymbol
                      )}`,
                      value: "simple",
                    },
                    {
                      label: `Wash + Ironing — ${formatPriceSync(
                        pricings.find((p: any) => p.serviceType === "full")
                          ?.price || 200,
                        currencySymbol
                      )}`,
                      value: "full",
                    },
                  ]}
                />
              </div>

              {/* Payment Method */}
              <div className="min-w-0 overflow-hidden">
                <label className="block text-sm font-medium text-[#0a1653] mb-2">
                  Payment method
                </label>
                <Select
                  value={paymentMethod}
                  onChange={(value) =>
                    setPaymentMethod(value as "cash" | "transfer")
                  }
                  className="w-full"
                  size="large"
                  style={{ width: "100%" }}
                  options={[
                    { label: "Cash (pay on site)", value: "cash" },
                    { label: "Bank transfer", value: "transfer" },
                  ]}
                />
              </div>
            </div>

            {/* Has Promotion Code Question */}
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-3">
                Do you have a promo code?
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setHasPromoCode(true);
                    setPromotionCode("");
                    setValidPromoCode(null);
                    setPromoCodeError("");
                  }}
                  className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all border-2 ${
                    hasPromoCode === true
                      ? "bg-[#4e75ff] text-white border-[#4e75ff] shadow-lg"
                      : "bg-white text-gray-700 border-gray-300 hover:border-[#4e75ff] hover:text-[#4e75ff]"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHasPromoCode(false);
                    setPromotionCode("");
                    setValidPromoCode(null);
                    setPromoCodeError("");
                  }}
                  className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all border-2 ${
                    hasPromoCode === false
                      ? "bg-[#4e75ff] text-white border-[#4e75ff] shadow-lg"
                      : "bg-white text-gray-700 border-gray-300 hover:border-[#4e75ff] hover:text-[#4e75ff]"
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            {/* Promotion Code - Only show if user has promo code */}
            {hasPromoCode === true && (
              <div>
                <label className="block text-sm font-medium text-[#0a1653] mb-2">
                  Promo code <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <Input
                    value={promotionCode}
                    onChange={(e) => {
                      setPromotionCode(e.target.value.toUpperCase());
                      setPromoCodeError("");
                      if (validPromoCode) setValidPromoCode(null);
                    }}
                    placeholder="Enter promo code"
                    size="large"
                    className={`flex-1 ${
                      validPromoCode ? "border-green-500" : ""
                    }`}
                    status={promoCodeError ? "error" : undefined}
                  />
                  <Button
                    type="primary"
                    onClick={validatePromoCode}
                    size="large"
                    disabled={!promotionCode}
                  >
                    Validate
                  </Button>
                </div>
                {promoCodeError && (
                  <p className="mt-1 text-xs text-red-600">{promoCodeError}</p>
                )}
                {validPromoCode && (
                  <p className="mt-1 text-xs text-green-600">
                    ✅ Valid code! {validPromoCode.discountPercentage}% discount
                  </p>
                )}
              </div>
            )}

            {/* Price Summary - Always show after service type selection */}
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="text-sm font-medium text-[#0a1653] mb-2">Summary</p>
              {validPromoCode ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Original price:</span>
                    <span className="line-through text-gray-400">
                      {formatPriceSync(originalPrice, currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">
                      Discount ({discountPercentage}%):
                    </span>
                    <span className="text-green-600 font-semibold">
                      -
                      {formatPriceSync(
                        originalPrice - finalPrice,
                        currencySymbol
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-300">
                    <span className="font-bold text-[#0a1653]">
                      Total amount:
                    </span>
                    <span className="text-2xl font-bold text-[#4e75ff]">
                      {formatPriceSync(finalPrice, currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-gray-600">
                      To pay now (50%):
                    </span>
                    <span className="text-lg font-semibold text-[#4e75ff]">
                      {formatPriceSync(half, currencySymbol)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#0a1653]">
                      Total amount:
                    </span>
                    <span className="text-2xl font-bold text-[#4e75ff]">
                      {formatPriceSync(originalPrice, currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-gray-600">
                      To pay now (50%):
                    </span>
                    <span className="text-lg font-semibold text-[#4e75ff]">
                      {formatPriceSync(half, currencySymbol)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Date Selection */}
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Availability date <span className="text-red-500">*</span>
              </label>
              {loadingSlots ? (
                <div className="px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500">
                  Loading slots...
                </div>
              ) : (
                <DatePicker
                  value={selectedDate}
                  onChange={handleDateChange}
                  disabledDate={disabledDate}
                  placeholder="Select a date"
                  className="w-full"
                  size="large"
                  format="DD/MM/YYYY"
                />
              )}
            </div>

            {/* Slot Selection */}
            {selectedDate && (
              <div>
                <label className="block text-sm font-medium text-[#0a1653] mb-2">
                  Time slot <span className="text-red-500">*</span>
                </label>
                {availableSlotsForDate.length === 0 ? (
                  <div className="px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500">
                    No slots available for this date
                  </div>
                ) : (
                  <Select
                    value={slotId || undefined}
                    onChange={(value) => setSlotId(value)}
                    className="w-full"
                    size="large"
                    placeholder="Choose a slot"
                    options={availableSlotsForDate.map((slot) => ({
                      label: `${slot.startTime} - ${slot.endTime}`,
                      value: slot._id,
                    }))}
                  />
                )}
              </div>
            )}

            {/* Transfer Info */}
            {paymentMethod === "transfer" && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0a1653] mb-2">
                    Name on bank account <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Full name as shown on the account"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#0a1653] mb-2">
                    Transfer{" "}
                    <span className="text-lg font-bold text-[#4e75ff]">
                      {formatPriceSync(half, currencySymbol)}
                    </span>{" "}
                    (half) to:
                  </p>
                  <div className="bg-white p-3 rounded border border-blue-100">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1">
                        <p className="font-mono text-lg text-[#4e75ff] font-semibold">
                          {bankInfo?.bankNumber || "+79205868497"}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Bank: {bankInfo?.bankName || "Bank"}
                        </p>
                      </div>
                      <Button
                        onClick={copyBankNumber}
                        icon={copied ? <CheckOutlined /> : <CopyOutlined />}
                        type="primary"
                        className="whitespace-nowrap"
                        style={{
                          backgroundColor: copied ? "#52c41a" : "#4e75ff",
                          borderColor: copied ? "#52c41a" : "#4e75ff",
                        }}
                      >
                        {copied ? "Copied!" : "Copy"}
                      </Button>
                    </div>
                  </div>
                </div>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={transferConfirmed}
                    onChange={(e) => setTransferConfirmed(e.target.checked)}
                    className="mt-1 w-5 h-5 text-[#4e75ff] border-gray-300 rounded focus:ring-2 focus:ring-[#4e75ff] cursor-pointer"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-[#0a1653] pt-1">
                    I confirm that I have made the transfer of{" "}
                    <span className="font-semibold">
                      {formatPriceSync(half, currencySymbol)}
                    </span>
                  </span>
                </label>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={submit}
              disabled={submitting}
              className="w-full px-6 py-4 bg-[#4e75ff] text-white text-lg font-semibold rounded-lg hover:bg-[#3d5fe6] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              {/*             {submitting ? "Envoi en cours..." : `Valider — Payer ${half} ₽ maintenant${validPromoCode ? ` (avec ${discountPercentage}% de réduction)` : ""}`}
               */}
              {submitting ? "Submitting..." : `Submit`}
            </button>
          </div>
        </div>
      </main>
    </ConfigProvider>
  );
}

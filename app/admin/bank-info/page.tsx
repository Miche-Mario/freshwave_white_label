// /app/admin/bank-info/page.tsx
"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Input, Button, Divider } from "antd";

export default function BankInfoPage() {
  const [bankNumber, setBankNumber] = useState("");
  const [bankName, setBankName] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState("₽");
  const [currencyName, setCurrencyName] = useState("Rouble");
  const [companyName, setCompanyName] = useState("FreshWave");
  const [defaultPhoneCountryCode, setDefaultPhoneCountryCode] = useState("+33");
  const [defaultPhoneCountryFlag, setDefaultPhoneCountryFlag] = useState("🇫🇷");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }

    // Load bank info
    fetch("/api/bank-info")
      .then((r) => r.json())
      .then((data) => {
        setBankNumber(data.bankNumber || "");
        setBankName(data.bankName || "");
      })
      .catch(() => {});

    // Load settings
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setCurrencySymbol(data.currencySymbol || "₽");
        setCurrencyName(data.currencyName || "Rouble");
        setCompanyName(data.companyName || "FreshWave");
        setDefaultPhoneCountryCode(data.defaultPhoneCountryCode || "+33");
        // Flag is no longer used in UI but kept for backward compatibility
        setDefaultPhoneCountryFlag(data.defaultPhoneCountryFlag || "🇫🇷");
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const saveBankInfo = async () => {
    setError("");
    setSuccess(false);
    if (!bankNumber || !bankName) {
      setError("Please fill in all bank fields");
      return;
    }

    const token = localStorage.getItem("admin_token");
    if (!token) return;

    setSaving(true);
    try {
      const res = await fetch("/api/bank-info", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bankNumber, bankName }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.error || "Error");
      }
    } catch (e) {
      setError("Save error");
    }
    setSaving(false);
  };

  const saveSettings = async () => {
    setError("");
    setSuccess(false);
    if (
      !currencySymbol ||
      !currencyName ||
      !companyName ||
      !defaultPhoneCountryCode
    ) {
      setError("Please fill in all configuration fields");
      return;
    }

    const token = localStorage.getItem("admin_token");
    if (!token) return;

    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currencySymbol,
          currencyName,
          companyName,
          defaultPhoneCountryCode,
          defaultPhoneCountryFlag: defaultPhoneCountryFlag || "🇫🇷", // Keep for backward compatibility
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        // Invalidate cache
        if (typeof window !== "undefined") {
          window.location.reload();
        }
      } else {
        setError(data.error || "Error");
      }
    } catch (e) {
      setError("Save error");
    }
    setSaving(false);
  };

  const saveAll = async () => {
    await saveBankInfo();
    await saveSettings();
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex items-center gap-4">
        <Image
          src="/logos/freshwave-high-resolution-logo-transparent.png"
          alt="FreshWave"
          width={60}
          height={60}
          className="object-contain"
        />
        <div>
          <h1 className="text-3xl font-bold text-[#0a1653]">
            General Settings
          </h1>
          <p className="text-gray-600">
            Manage bank information, currency and company name
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Bank Info Section */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-4">
            Bank Information (Mobile Money)
          </h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Bank account number <span className="text-red-500">*</span>
              </label>
              <Input
                value={bankNumber}
                onChange={(e) => setBankNumber(e.target.value)}
                placeholder="+7 900 123 45 67"
                size="large"
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">
                This number will be displayed to customers for bank transfer
                payments
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Bank name <span className="text-red-500">*</span>
              </label>
              <Input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Tinkoff"
                size="large"
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">
                The bank name will be displayed with the account number
              </p>
            </div>
          </div>
        </div>

        {/* Settings Section */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-4">
            General Configuration
          </h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Company name <span className="text-red-500">*</span>
              </label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="FreshWave"
                size="large"
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">
                The company name will be displayed on the website and in emails
              </p>
            </div>

            <Divider />

            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Currency symbol <span className="text-red-500">*</span>
              </label>
              <Input
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                placeholder=""
                size="large"
                className="w-full"
                maxLength={5}
              />
              <p className="mt-1 text-xs text-gray-500">
                Symbol used to display prices (e.g.: ₽, €, $, £)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Currency name <span className="text-red-500">*</span>
              </label>
              <Input
                value={currencyName}
                onChange={(e) => setCurrencyName(e.target.value)}
                placeholder="Rouble"
                size="large"
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">
                Full name of the currency (e.g.: Rouble, Euro, Dollar)
              </p>
            </div>

            <Divider />

            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">
                Default phone country code{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                value={defaultPhoneCountryCode}
                onChange={(e) => setDefaultPhoneCountryCode(e.target.value)}
                placeholder="+33"
                size="large"
                className="w-full"
              />
              <p className="mt-1 text-xs text-gray-500">
                Default country code for phone numbers (e.g.: +33 for France, +1
                for USA, +7 for Russia)
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-600">
              ✅ Settings updated successfully
            </p>
          </div>
        )}

        {/* Save Button */}
        <Button
          type="primary"
          onClick={saveAll}
          loading={saving}
          size="large"
          className="w-full"
        >
          Save all settings
        </Button>
      </div>
    </div>
  );
}

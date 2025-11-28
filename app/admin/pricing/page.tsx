"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Input, Button } from "antd";
import { formatPriceSync, getCurrencySymbol } from "@/lib/format";

export default function PricingPage() {
  const [pricings, setPricings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editOldPrice, setEditOldPrice] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState("₽");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }
    loadPricings(token);
    
    // Load currency symbol
    fetch("/api/settings")
      .then(r => r.json())
      .then(data => {
        if (data.currencySymbol) {
          setCurrencySymbol(data.currencySymbol);
        }
      })
      .catch(() => {});
  }, []);

  const loadPricings = async (token: string) => {
    try {
      const res = await fetch("/api/pricing", {
        headers: { "authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      let pricingsData = data.pricings || [];
      
      // Initialize default pricings if not exist
      if (pricingsData.length === 0) {
        // Create default pricings
        await fetch("/api/pricing", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            serviceType: "simple",
            price: 130,
            oldPrice: 240
          })
        });
        await fetch("/api/pricing", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            serviceType: "full",
            price: 200,
            oldPrice: 380
          })
        });
        // Reload
        const res2 = await fetch("/api/pricing", {
          headers: { "authorization": `Bearer ${token}` }
        });
        const data2 = await res2.json();
        pricingsData = data2.pricings || [];
      }
      
      setPricings(pricingsData);
      setLoading(false);
    } catch (e) {
      setLoading(false);
    }
  };

  const startEdit = (pricing: any) => {
    setEditing(pricing);
    setEditPrice(pricing.price?.toString() || "");
    setEditOldPrice(pricing.oldPrice?.toString() || "");
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditPrice("");
    setEditOldPrice("");
  };

  const savePricing = async () => {
    if (!editing || !editPrice || !editOldPrice) return;
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/pricing", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        serviceType: editing.serviceType,
        price: Number(editPrice),
        oldPrice: Number(editOldPrice)
      })
    });

    if (res.ok) {
      cancelEdit();
      loadPricings(token);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen p-6 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">Loading...</div>
        </div>
      </main>
    );
  }

  // Initialize default pricings if not exist
  const simplePricing = pricings.find((p: any) => p.serviceType === "simple") || { serviceType: "simple", price: 130, oldPrice: 240 };
  const fullPricing = pricings.find((p: any) => p.serviceType === "full") || { serviceType: "full", price: 200, oldPrice: 380 };

  return (
    <main className="min-h-screen p-6 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/logos/freshwave-high-resolution-logo-transparent.png"
              alt="FreshWave"
              width={60}
              height={60}
              className="object-contain"
            />
            <div>
              <h1 className="text-3xl font-bold text-[#0a1653]">Pricing Management</h1>
              <p className="text-gray-600">Create and modify prices</p>
            </div>
          </div>
          <Link
            href="/admin/dashboard"
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Simple Pricing */}
          <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-[#0a1653] mb-4">Simple Wash</h2>
            {editing?.serviceType === simplePricing.serviceType ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0a1653] mb-2">Current price ({currencySymbol})</label>
                  <Input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    size="large"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a1653] mb-2">Old price ({currencySymbol})</label>
                  <Input
                    type="number"
                    value={editOldPrice}
                    onChange={(e) => setEditOldPrice(e.target.value)}
                    size="large"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="primary" onClick={savePricing} className="flex-1">
                    Save
                  </Button>
                  <Button onClick={cancelEdit} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Current price</p>
                  <p className="text-3xl font-bold text-[#4e75ff]">{formatPriceSync(simplePricing.price, currencySymbol)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Old price</p>
                  <p className="text-lg text-gray-500 line-through">{formatPriceSync(simplePricing.oldPrice, currencySymbol)}</p>
                </div>
                <Button type="primary" onClick={() => startEdit(simplePricing)} className="w-full">
                  Edit
                </Button>
              </div>
            )}
          </div>

          {/* Full Pricing */}
          <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-[#0a1653] mb-4">Wash + Ironing</h2>
            {editing?.serviceType === fullPricing.serviceType ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0a1653] mb-2">Current price ({currencySymbol})</label>
                  <Input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    size="large"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a1653] mb-2">Old price ({currencySymbol})</label>
                  <Input
                    type="number"
                    value={editOldPrice}
                    onChange={(e) => setEditOldPrice(e.target.value)}
                    size="large"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="primary" onClick={savePricing} className="flex-1">
                    Save
                  </Button>
                  <Button onClick={cancelEdit} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Current price</p>
                  <p className="text-3xl font-bold text-[#4e75ff]">{formatPriceSync(fullPricing.price, currencySymbol)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Old price</p>
                  <p className="text-lg text-gray-500 line-through">{formatPriceSync(fullPricing.oldPrice, currencySymbol)}</p>
                </div>
                <Button type="primary" onClick={() => startEdit(fullPricing)} className="w-full">
                  Edit
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}


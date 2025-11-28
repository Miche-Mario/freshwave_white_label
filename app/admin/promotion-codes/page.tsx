"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Input, Button, Space } from "antd";

export default function PromotionCodesPage() {
  const [codes, setCodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCode, setNewCode] = useState("");
  const [newDiscount, setNewDiscount] = useState("");
  const [editing, setEditing] = useState<any | null>(null);
  const [editDiscount, setEditDiscount] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }
    loadCodes(token);
  }, []);

  const loadCodes = async (token: string) => {
    try {
      const res = await fetch("/api/promotion-codes", {
        headers: { "authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setCodes(data.codes || []);
      setLoading(false);
    } catch (e) {
      setLoading(false);
    }
  };

  const createCode = async () => {
    if (!newCode || !newDiscount) return;
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/promotion-codes", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "create",
        code: { code: newCode, discountPercentage: Number(newDiscount) }
      })
    });

    if (res.ok) {
      setNewCode("");
      setNewDiscount("");
      loadCodes(token);
    } else {
      const data = await res.json();
      alert(data.error || "Erreur");
    }
  };

  const startEdit = (code: any) => {
    setEditing(code);
    setEditDiscount(code.discountPercentage?.toString() || "");
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditDiscount("");
  };

  const updateCode = async () => {
    if (!editing || !editDiscount) return;
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/promotion-codes", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "update",
        code: { id: editing._id, discountPercentage: Number(editDiscount) }
      })
    });

    if (res.ok) {
      cancelEdit();
      loadCodes(token);
    }
  };

  const toggleCode = async (codeId: string) => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/promotion-codes", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "toggle",
        code: { id: codeId }
      })
    });

    if (res.ok) {
      loadCodes(token);
    }
  };

  const deleteCode = async (codeId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce code promo ?")) return;
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/promotion-codes", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "delete",
        code: { id: codeId }
      })
    });

    if (res.ok) {
      loadCodes(token);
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
              <h1 className="text-3xl font-bold text-[#0a1653]">Promo Codes Management</h1>
              <p className="text-gray-600">Create and manage promotional codes</p>
            </div>
          </div>
          <Link
            href="/admin/dashboard"
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back
          </Link>
        </div>

        {/* Create Code Form */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6 mb-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-4">Create a promo code</h2>
          <Space.Compact className="w-full" style={{ display: "flex" }}>
            <Input
              placeholder="Code (e.g.: PROMO10)"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              size="large"
              style={{ flex: 1 }}
            />
            <Input
              type="number"
              placeholder="Discount (%)"
              value={newDiscount}
              onChange={(e) => setNewDiscount(e.target.value)}
              size="large"
              style={{ width: 150 }}
              min={0}
              max={100}
            />
            <Button type="primary" onClick={createCode} size="large" disabled={!newCode || !newDiscount}>
              Add
            </Button>
          </Space.Compact>
        </div>

        {/* Codes List */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-6">Promo codes ({codes.length})</h2>
          {codes.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No promo codes</div>
          ) : (
            <div className="space-y-4">
              {codes.map(code => (
                <div
                  key={code._id}
                  className={`p-4 border rounded-lg transition-shadow ${
                    editing?._id === code._id
                      ? "border-[#4e75ff] shadow-lg bg-blue-50/30"
                      : "border-gray-200 hover:shadow-md"
                  }`}
                >
                  {editing?._id === code._id ? (
                    <div className="space-y-4">
                      <div>
                        <p className="font-semibold text-[#0a1653] mb-2">Code: {code.code}</p>
                        <label className="block text-sm font-medium text-[#0a1653] mb-2">Discount (%)</label>
                        <Input
                          type="number"
                          value={editDiscount}
                          onChange={(e) => setEditDiscount(e.target.value)}
                          size="large"
                          min={0}
                          max={100}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button type="primary" onClick={updateCode} className="flex-1">
                          Save
                        </Button>
                        <Button onClick={cancelEdit} className="flex-1">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono text-lg font-bold text-[#0a1653]">{code.code}</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            code.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}>
                            {code.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="text-gray-600">
                          Discount of <span className="font-semibold text-[#4e75ff]">{code.discountPercentage}%</span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => toggleCode(code._id)}
                          className={code.isActive ? "" : "text-green-600"}
                        >
                          {code.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button onClick={() => startEdit(code)}>Edit</Button>
                        <Button danger onClick={() => deleteCode(code._id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}


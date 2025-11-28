"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function SlotsPage() {
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState("");
  const [newStartTime, setNewStartTime] = useState("");
  const [newEndTime, setNewEndTime] = useState("");
  const [editingSlot, setEditingSlot] = useState<any | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }
    loadSlots(token);
  }, []);

  const loadSlots = async (token: string) => {
    try {
      const res = await fetch("/api/slots/list");
      const data = await res.json();
      setSlots(data.slots || []);
      setLoading(false);
    } catch (e) {
      setLoading(false);
    }
  };

  const createSlot = async () => {
    if (!newDate || !newStartTime || !newEndTime) return;
    if (newEndTime <= newStartTime) {
      alert("L'heure de fin doit être supérieure à l'heure de début");
      return;
    }
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/slots/update", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "create",
        slot: { date: newDate, startTime: newStartTime, endTime: newEndTime, isAvailable: true }
      })
    });
    if (res.ok) {
      setNewDate("");
      setNewStartTime("");
      setNewEndTime("");
      loadSlots(token);
    }
  };

  const toggleSlot = async (slotId: string) => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/slots/update", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "toggle",
        slot: { id: slotId }
      })
    });
    if (res.ok) {
      loadSlots(token);
    }
  };

  const startEditSlot = (slot: any) => {
    setEditingSlot(slot);
    setEditDate(slot.date);
    setEditStartTime(slot.startTime || slot.time || "");
    setEditEndTime(slot.endTime || "");
  };

  const cancelEdit = () => {
    setEditingSlot(null);
    setEditDate("");
    setEditStartTime("");
    setEditEndTime("");
  };

  const updateSlot = async () => {
    if (!editDate || !editStartTime || !editEndTime || !editingSlot) return;
    if (editEndTime <= editStartTime) {
      alert("L'heure de fin doit être supérieure à l'heure de début");
      return;
    }
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/slots/update", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "update",
        slot: { 
          id: editingSlot._id, 
          date: editDate, 
          startTime: editStartTime, 
          endTime: editEndTime
        }
      })
    });
    if (res.ok) {
      cancelEdit();
      loadSlots(token);
    }
  };

  const deleteSlot = async (slotId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce créneau ?")) return;
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const res = await fetch("/api/slots/update", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        action: "delete",
        slot: { id: slotId }
      })
    });
    if (res.ok) {
      loadSlots(token);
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
        {/* Header */}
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
              <h1 className="text-3xl font-bold text-[#0a1653]">Slots Management</h1>
              <p className="text-gray-600">Create and manage availability</p>
            </div>
          </div>
          <Link
            href="/admin/dashboard"
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back
          </Link>
        </div>

        {/* Create Slot Form */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6 mb-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-4">Create a new slot</h2>
          <p className="text-sm text-gray-600 mb-4">Define the time slot availability freely</p>
          <div className="flex gap-3">
            <input
              type="date"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
            />
            <div className="flex-1 flex items-center gap-2">
              <input
                type="time"
                value={newStartTime}
                onChange={e => setNewStartTime(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
                placeholder="Start time"
              />
              <span className="text-gray-400 font-medium">to</span>
              <input
                type="time"
                value={newEndTime}
                onChange={e => setNewEndTime(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
                placeholder="End time"
              />
            </div>
            <button
              onClick={createSlot}
              disabled={!newDate || !newStartTime || !newEndTime}
              className="px-6 py-3 bg-[#4e75ff] text-white font-semibold rounded-lg hover:bg-[#3d5fe6] transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
        </div>

        {/* Slots List */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-6">Slots ({slots.length})</h2>
          {slots.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No slots</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {slots.map(slot => (
                <div
                  key={slot._id}
                  className={`p-4 border rounded-lg transition-shadow ${
                    editingSlot?._id === slot._id
                      ? "border-[#4e75ff] shadow-lg bg-blue-50/30"
                      : "border-gray-200 hover:shadow-md"
                  }`}
                >
                  {editingSlot?._id === slot._id ? (
                    // Edit Mode
                    <div className="space-y-4">
                      <div className="font-semibold text-[#0a1653] mb-2">Edit slot</div>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={editDate}
                          onChange={e => setEditDate(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent text-sm"
                        />
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            type="time"
                            value={editStartTime}
                            onChange={e => setEditStartTime(e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent text-sm"
                          />
                          <span className="text-gray-400 text-sm">to</span>
                          <input
                            type="time"
                            value={editEndTime}
                            onChange={e => setEditEndTime(e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent text-sm"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={updateSlot}
                          disabled={!editDate || !editStartTime || !editEndTime}
                          className="flex-1 px-4 py-2 bg-[#4e75ff] text-white text-sm font-semibold rounded-lg hover:bg-[#3d5fe6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display Mode
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <div className="font-semibold text-[#0a1653] mb-1">
                          {new Date(slot.date).toLocaleDateString("en-US", {
                            weekday: "long",
                            day: "numeric",
                            month: "long"
                          })}
                        </div>
                        <div className="text-lg font-medium text-gray-700">
                          {slot.startTime && slot.endTime 
                            ? `${slot.startTime} - ${slot.endTime}`
                            : slot.time || (slot.startTime || 'N/A')}
                        </div>
                        <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${
                          slot.isAvailable
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {slot.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <button
                          onClick={() => toggleSlot(slot._id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                            slot.isAvailable
                              ? "bg-red-50 text-red-700 hover:bg-red-100"
                              : "bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                        >
                          {slot.isAvailable ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          onClick={() => startEditSlot(slot)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteSlot(slot._id)}
                          className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Delete
                        </button>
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


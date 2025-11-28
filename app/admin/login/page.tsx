// /app/admin/login/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  const submit = async () => {
    setErr(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: {"content-type": "application/json"},
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data?.token) {
      localStorage.setItem("admin_token", data.token);
      router.push("/admin/dashboard");
    } else {
      setErr(data?.error || "Error");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-md w-full">
        <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-100">
          <div className="text-center mb-6">
            <Image
              src="/logos/freshwave-high-resolution-logo-transparent.png"
              alt="FreshWave"
              width={120}
              height={120}
              className="object-contain mx-auto mb-4"
            />
            <h1 className="text-2xl font-semibold text-[#0a1653]">Admin — Login</h1>
          </div>
          <div className="space-y-4">
            <div>
              <input
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
              />
            </div>
            <div>
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                type="password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4e75ff] focus:border-transparent transition-all"
              />
            </div>
            {err && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{err}</p>
              </div>
            )}
            <button
              onClick={submit}
              className="w-full px-6 py-3 bg-[#4e75ff] text-white font-semibold rounded-lg hover:bg-[#3d5fe6] transition-colors shadow-lg hover:shadow-xl"
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}


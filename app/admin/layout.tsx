// /app/admin/layout.tsx
"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  DashboardOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  GiftOutlined,
  BankOutlined,
  LogoutOutlined,
  BarChartOutlined,
  SafetyOutlined
} from "@ant-design/icons";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Don't redirect if on login page
    if (pathname === "/admin/login") {
      return;
    }
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/admin/login");
    }
  }, [router, pathname]);

  if (!mounted) {
    return null;
  }

  // Don't show sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const menuItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: <DashboardOutlined /> },
    { href: "/admin/stats", label: "Statistiques", icon: <BarChartOutlined /> },
    { href: "/admin/slots", label: "Créneaux", icon: <ClockCircleOutlined /> },
    { href: "/admin/pricing", label: "Tarifs", icon: <DollarOutlined /> },
    { href: "/admin/promotion-codes", label: "Codes promo", icon: <GiftOutlined /> },
    { href: "/admin/bank-info", label: "Infos bancaires", icon: <BankOutlined /> },
    { href: "/admin/change-password", label: "Change Password", icon: <SafetyOutlined /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-10">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Image
              src="/logos/freshwave-high-resolution-logo-transparent.png"
              alt="FreshWave"
              width={40}
              height={40}
              className="object-contain"
            />
            <div>
              <h1 className="text-lg font-bold text-[#0a1653]">Admin</h1>
              <p className="text-xs text-gray-500">FreshWave</p>
            </div>
          </div>
        </div>
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== "/admin/dashboard" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-[#4e75ff] text-white shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <LogoutOutlined className="text-lg" />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-6">
        {children}
      </main>
    </div>
  );
}


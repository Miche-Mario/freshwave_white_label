// /app/admin/dashboard/page.tsx
"use client";
import { useEffect, useState } from "react";
import { DatePicker, Select, Button, Tag, message } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { ConfigProvider } from "antd";
import enUS from "antd/locale/en_US";
import "dayjs/locale/en";
import { formatPriceSync, getCurrencySymbol } from "@/lib/format";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  CloseCircleOutlined,
  ShoppingOutlined
} from "@ant-design/icons";

const { RangePicker } = DatePicker;

const statusConfig: { [key: string]: { label: string; color: string; icon: any } } = {
  pending: { label: "Pending", color: "orange", icon: <ClockCircleOutlined /> },
  first_payment_received: { label: "1st payment received", color: "blue", icon: <DollarOutlined /> },
  second_payment_received: { label: "2nd payment received", color: "cyan", icon: <DollarOutlined /> },
  delivered: { label: "Delivered", color: "green", icon: <CheckCircleOutlined /> },
  cancelled: { label: "Cancelled", color: "red", icon: <CloseCircleOutlined /> }
};

export default function Dashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currencySymbol, setCurrencySymbol] = useState("₽");
  
  // Filters
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("all");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }
    loadOrders(token);
    
    // Load currency symbol
    fetch("/api/settings")
      .then(r => r.json())
      .then(data => {
        if (data.currencySymbol) {
          setCurrencySymbol(data.currencySymbol);
        }
      })
      .catch(() => {});
  }, [dateRange, statusFilter, serviceTypeFilter, paymentMethodFilter]);

  const loadOrders = async (token: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (dateRange[0] && dateRange[1]) {
        params.append("startDate", dateRange[0].startOf('day').toISOString());
        params.append("endDate", dateRange[1].endOf('day').toISOString());
      }

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      if (serviceTypeFilter !== "all") {
        params.append("serviceType", serviceTypeFilter);
      }

      if (paymentMethodFilter !== "all") {
        params.append("paymentMethod", paymentMethodFilter);
      }

      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        headers: { "authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (e) {
      console.error("Error loading orders:", e);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    // Optimistic update - update local state immediately
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order._id === orderId 
          ? { ...order, status: newStatus, updatedAt: new Date() }
          : order
      )
    );

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ orderId, status: newStatus })
      });

      const data = await res.json();
      if (data.success) {
        message.success("Status updated successfully");
        // Update with server response to ensure consistency
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order._id === orderId 
              ? { ...order, ...data.order }
              : order
          )
        );
      } else {
        message.error(data.error || "Error updating");
        // Revert on error
        loadOrders(token);
      }
    } catch (e) {
      message.error("Error updating");
      // Revert on error
      loadOrders(token);
    }
  };

  const resetFilters = () => {
    setDateRange([null, null]);
    setStatusFilter("all");
    setServiceTypeFilter("all");
    setPaymentMethodFilter("all");
  };

  if (loading && orders.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  return (
    <ConfigProvider locale={enUS}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0a1653]">Dashboard</h1>
          <p className="text-gray-600">Order management</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">Period</label>
              <RangePicker
                value={dateRange}
                onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
                format="DD/MM/YYYY"
                className="w-full"
                placeholder={["Start date", "End date"]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">Status</label>
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-full"
                options={[
                  { label: "All", value: "all" },
                  { label: "Pending", value: "pending" },
                  { label: "1st payment received", value: "first_payment_received" },
                  { label: "2nd payment received", value: "second_payment_received" },
                  { label: "Delivered", value: "delivered" },
                  { label: "Cancelled", value: "cancelled" }
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">Service type</label>
              <Select
                value={serviceTypeFilter}
                onChange={setServiceTypeFilter}
                className="w-full"
                options={[
                  { label: "All", value: "all" },
                  { label: "Simple wash", value: "simple" },
                  { label: "Wash + Ironing", value: "full" }
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0a1653] mb-2">Payment method</label>
              <Select
                value={paymentMethodFilter}
                onChange={setPaymentMethodFilter}
                className="w-full"
                options={[
                  { label: "All", value: "all" },
                  { label: "Cash", value: "cash" },
                  { label: "Transfer", value: "transfer" }
                ]}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={resetFilters} className="w-full">
                Reset
              </Button>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-[#0a1653] mb-6">
            Orders ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No orders</div>
          ) : (
            <div className="space-y-4">
              {orders.map(o => {
                const statusInfo = statusConfig[o.status || "pending"];
                return (
                  <div key={o._id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            o.serviceType === "simple" 
                              ? "bg-blue-100 text-blue-800" 
                              : "bg-purple-100 text-purple-800"
                          }`}>
                            {o.serviceType === "simple" ? "Simple wash" : "Wash + Ironing"}
                          </span>
                          <Tag
                            icon={statusInfo.icon}
                            color={statusInfo.color}
                            className="text-sm"
                          >
                            {statusInfo.label}
                          </Tag>
                          {o.paymentConfirmed && (
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                              ✓ Paiement confirmé
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div><span className="font-medium">Tél:</span> {o.phonePrimary} {o.phoneSecondary ? ` / ${o.phoneSecondary}` : ""}</div>
                          <div><span className="font-medium">Adresse:</span> {o.address}</div>
                          {o.paymentMethod === "transfer" && o.accountName && (
                            <div><span className="font-medium">Nom compte:</span> {o.accountName}</div>
                          )}
                          {o.promotionCode && (
                            <div className="mt-2">
                              <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                                🎁 Code promo: {o.promotionCode} (-{o.discountPercentage}%)
                              </span>
                            </div>
                          )}
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            {o.promotionCode && o.discountPercentage > 0 ? (
                              <div className="space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Original price:</span>
                                  <span className="line-through text-gray-400">{formatPriceSync(o.originalPrice, currencySymbol)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Discount:</span>
                                  <span className="text-green-600">-{formatPriceSync(o.originalPrice - o.discountedPrice, currencySymbol)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-[#0a1653]">
                                  <span>Total amount:</span>
                                  <span className="text-[#4e75ff]">{formatPriceSync(o.discountedPrice, currencySymbol)}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex justify-between font-bold text-[#0a1653]">
                                <span>Montant total:</span>
                                <span className="text-[#4e75ff]">{formatPriceSync(o.discountedPrice || o.originalPrice, currencySymbol)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-sm text-gray-600 ml-4">
                        <div className="font-medium text-[#0a1653] mb-1">
                          {new Date(o.createdAt).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          })}
                        </div>
                        <div className="text-xs">
                          {new Date(o.createdAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </div>
                        <div className="mt-2 px-2 py-1 bg-gray-100 rounded text-xs">
                          {o.paymentMethod === "cash" ? "Cash" : "Transfer"}
                        </div>
                      </div>
                    </div>
                    
                    {/* Status Update */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <label className="block text-sm font-medium text-[#0a1653] mb-2">
                        Update status:
                      </label>
                      <Select
                        value={o.status || "pending"}
                        onChange={(value) => updateOrderStatus(o._id, value)}
                        className="w-full"
                        options={[
                          { label: "Pending", value: "pending" },
                          { label: "1st payment received", value: "first_payment_received" },
                          { label: "2nd payment received", value: "second_payment_received" },
                          { label: "Delivered", value: "delivered" },
                          { label: "Cancelled", value: "cancelled" }
                        ]}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ConfigProvider>
  );
}

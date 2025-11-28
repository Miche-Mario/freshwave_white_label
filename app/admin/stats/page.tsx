// /app/admin/stats/page.tsx
"use client";
import { useEffect, useState } from "react";
import { DatePicker, Select, Button, Card, Statistic, Table, ConfigProvider, Tag as AntTag } from "antd";
import enUS from "antd/locale/en_US";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import "dayjs/locale/en";
import { formatPriceSync, getCurrencySymbol } from "@/lib/format";
import {
  DollarOutlined,
  ShoppingOutlined,
  CreditCardOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  GiftOutlined,
  CloseCircleOutlined
} from "@ant-design/icons";

const { RangePicker } = DatePicker;

export default function StatsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [dailyRevenue, setDailyRevenue] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("₽");

  // Filters
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [serviceType, setServiceType] = useState<string>("all");
  const [paymentMethod, setPaymentMethod] = useState<string>("all");
  const [paymentConfirmed, setPaymentConfirmed] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }
    loadStats(token);
    
    // Load currency symbol
    fetch("/api/settings")
      .then(r => r.json())
      .then(data => {
        if (data.currencySymbol) {
          setCurrencySymbol(data.currencySymbol);
        }
      })
      .catch(() => {});
  }, [dateRange, serviceType, paymentMethod, paymentConfirmed, statusFilter]);

  const loadStats = async (token: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (dateRange[0] && dateRange[1]) {
        params.append("startDate", dateRange[0].startOf('day').toISOString());
        params.append("endDate", dateRange[1].endOf('day').toISOString());
      }

      if (serviceType !== "all") {
        params.append("serviceType", serviceType);
      }

      if (paymentMethod !== "all") {
        params.append("paymentMethod", paymentMethod);
      }

      if (paymentConfirmed !== "all") {
        params.append("paymentConfirmed", paymentConfirmed);
      }

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      const res = await fetch(`/api/admin/stats?${params.toString()}`, {
        headers: { "authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setStats(data.stats);
      setDailyRevenue(data.dailyRevenue || []);
      setOrders(data.orders || []);
    } catch (e) {
      console.error("Error loading stats:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setDateRange([null, null]);
    setServiceType("all");
    setPaymentMethod("all");
    setPaymentConfirmed("all");
    setStatusFilter("all");
  };

  const columns = [
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => new Date(date).toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    },
    {
      title: "Service",
      dataIndex: "serviceType",
      key: "serviceType",
      render: (type: string) => (
        <span className={type === "simple" ? "text-blue-600" : "text-purple-600"}>
          {type === "simple" ? "Simple wash" : "Wash + Ironing"}
        </span>
      )
    },
    {
      title: "Montant",
      dataIndex: "discountedPrice",
      key: "amount",
      render: (price: number, record: any) => {
        const amount = price || record.originalPrice || 0;
        return (
          <span className="font-semibold text-[#4e75ff]">
            {formatPriceSync(amount, currencySymbol)}
            {record.promotionCode && (
              <span className="ml-2 text-xs text-green-600">
                (-{record.discountPercentage}%)
              </span>
            )}
          </span>
        );
      }
    },
    {
      title: "Paiement",
      dataIndex: "paymentMethod",
      key: "paymentMethod",
      render: (method: string, record: any) => (
        <div>
          <span>{method === "cash" ? "Cash" : "Transfer"}</span>
          {method === "transfer" && record.paymentConfirmed && (
            <span className="ml-2 text-xs text-green-600">✓ Confirmé</span>
          )}
        </div>
      )
    },
    {
      title: "Statut",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const statusConfig: { [key: string]: { label: string; color: string; icon: any } } = {
          pending: { label: "En attente", color: "orange", icon: <ClockCircleOutlined /> },
          first_payment_received: { label: "1er paiement", color: "blue", icon: <DollarOutlined /> },
          second_payment_received: { label: "2ème paiement", color: "cyan", icon: <DollarOutlined /> },
          delivered: { label: "Delivered", color: "green", icon: <CheckCircleOutlined /> },
          cancelled: { label: "Cancelled", color: "red", icon: <CloseCircleOutlined /> }
        };
        const statusInfo = statusConfig[status || "pending"];
        return (
          <AntTag icon={statusInfo.icon} color={statusInfo.color}>
            {statusInfo.label}
          </AntTag>
        );
      }
    }
  ];

  if (loading && !stats) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  return (
    <ConfigProvider locale={enUS}>
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0a1653]">Statistics</h1>
        <p className="text-gray-600">Order and revenue analysis</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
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
            <label className="block text-sm font-medium text-[#0a1653] mb-2">Service type</label>
            <Select
              value={serviceType}
              onChange={setServiceType}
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
              value={paymentMethod}
              onChange={setPaymentMethod}
              className="w-full"
              options={[
                { label: "All", value: "all" },
                { label: "Cash", value: "cash" },
                { label: "Transfer", value: "transfer" }
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0a1653] mb-2">Payment status</label>
            <Select
              value={paymentConfirmed}
              onChange={setPaymentConfirmed}
              className="w-full"
              options={[
                { label: "All", value: "all" },
                { label: "Confirmed", value: "true" },
                { label: "Pending", value: "false" }
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0a1653] mb-2">Order status</label>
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
          <div className="flex items-end">
            <Button onClick={resetFilters} className="w-full">
              Reset
            </Button>
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <Statistic
              title="Total orders"
              value={stats.totalOrders}
              prefix={<ShoppingOutlined />}
              valueStyle={{ color: '#4e75ff' }}
            />
          </Card>
          <Card>
            <Statistic
              title="Total revenue"
              value={stats.totalRevenue}
              prefix={<DollarOutlined />}
              suffix={currencySymbol}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
          <Card>
            <Statistic
              title="Average order value"
              value={stats.averageOrderValue}
              prefix={<CreditCardOutlined />}
              suffix={currencySymbol}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
          <Card>
            <Statistic
              title="Confirmed payments"
              value={stats.confirmedPayments}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </div>
      )}

      {/* Breakdown Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <div className="text-sm text-gray-600 mb-1">Simple wash</div>
            <div className="text-2xl font-bold text-blue-600">{stats.simpleOrders}</div>
            <div className="text-sm text-gray-500 mt-1">{formatPriceSync(stats.simpleRevenue, currencySymbol)}</div>
          </Card>
          <Card>
            <div className="text-sm text-gray-600 mb-1">Wash + Ironing</div>
            <div className="text-2xl font-bold text-purple-600">{stats.fullOrders}</div>
            <div className="text-sm text-gray-500 mt-1">{formatPriceSync(stats.fullRevenue, currencySymbol)}</div>
          </Card>
          <Card>
            <div className="text-sm text-gray-600 mb-1">Cash</div>
            <div className="text-2xl font-bold text-[#0a1653]">{stats.cashOrders}</div>
            <div className="text-sm text-gray-500 mt-1">{formatPriceSync(stats.cashRevenue, currencySymbol)}</div>
          </Card>
          <Card>
            <div className="text-sm text-gray-600 mb-1">Transfer</div>
            <div className="text-2xl font-bold text-[#0a1653]">{stats.transferOrders}</div>
            <div className="text-sm text-gray-500 mt-1">{formatPriceSync(stats.transferRevenue, currencySymbol)}</div>
            {stats.pendingPayments > 0 && (
              <div className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                <ClockCircleOutlined /> {stats.pendingPayments} pending
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Status Breakdown */}
      {stats && stats.statusCounts && (
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-[#0a1653] mb-4">Status breakdown</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <ClockCircleOutlined className="text-2xl text-orange-600 mb-2" />
              <div className="text-xl font-bold text-orange-600">{stats.statusCounts.pending || 0}</div>
              <div className="text-xs text-gray-600 mt-1">Pending</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <DollarOutlined className="text-2xl text-blue-600 mb-2" />
              <div className="text-xl font-bold text-blue-600">{stats.statusCounts.first_payment_received || 0}</div>
              <div className="text-xs text-gray-600 mt-1">1st payment</div>
            </div>
            <div className="text-center p-3 bg-cyan-50 rounded-lg">
              <DollarOutlined className="text-2xl text-cyan-600 mb-2" />
              <div className="text-xl font-bold text-cyan-600">{stats.statusCounts.second_payment_received || 0}</div>
              <div className="text-xs text-gray-600 mt-1">2nd payment</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <CheckCircleOutlined className="text-2xl text-green-600 mb-2" />
              <div className="text-xl font-bold text-green-600">{stats.statusCounts.delivered || 0}</div>
              <div className="text-xs text-gray-600 mt-1">Delivered</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <CloseCircleOutlined className="text-2xl text-red-600 mb-2" />
              <div className="text-xl font-bold text-red-600">{stats.statusCounts.cancelled || 0}</div>
              <div className="text-xs text-gray-600 mt-1">Cancelled</div>
            </div>
          </div>
        </Card>
      )}

      {/* Discounts Card */}
      {stats && stats.ordersWithDiscount > 0 && (
        <Card className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1 flex items-center gap-2">
                <GiftOutlined /> Promo codes used
              </div>
              <div className="text-2xl font-bold text-green-600">{stats.ordersWithDiscount}</div>
              <div className="text-sm text-gray-500 mt-1">Total discount: {formatPriceSync(stats.totalDiscounts, currencySymbol)}</div>
            </div>
          </div>
        </Card>
      )}

      {/* Daily Revenue Chart (Simple bar visualization) */}
      {dailyRevenue.length > 0 && (
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-[#0a1653] mb-4">Daily revenue</h3>
          <div className="space-y-2">
            {dailyRevenue.slice(-7).map((item: any) => {
              const maxRevenue = Math.max(...dailyRevenue.map((d: any) => d.revenue));
              const percentage = (item.revenue / maxRevenue) * 100;
              return (
                <div key={item.date} className="flex items-center gap-4">
                  <div className="w-24 text-sm text-gray-600">
                    {dayjs(item.date).format("DD/MM")}
                  </div>
                  <div className="flex-1">
                    <div className="relative h-8 bg-gray-100 rounded overflow-hidden">
                      <div
                        className="absolute top-0 left-0 h-full bg-[#4e75ff] rounded transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-medium text-[#0a1653]">
                        <span>{formatPriceSync(item.revenue, currencySymbol)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Orders Table */}
      <Card>
        <h3 className="text-lg font-semibold text-[#0a1653] mb-4">Recent orders ({orders.length})</h3>
        <Table
          dataSource={orders}
          columns={columns}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
          loading={loading}
        />
      </Card>
    </div>
    </ConfigProvider>
  );
}


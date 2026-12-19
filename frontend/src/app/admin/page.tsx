"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface DashboardOrder {
  id: number;
  code: string;
  customer: string;
  phone: string;
  product: string;
  total: number;
  status:
    | "Chờ thanh toán"
    | "Chờ xác nhận"
    | "Đã thanh toán"
    | "Đã xác nhận"
    | "Đang giao"
    | "Hoàn tất"
    | "Đã hủy";
  payment: string;
  time: string;
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [stats, setStats] = useState([
    {
      label: "Tổng doanh thu",
      value: 0,
      subtext: "Dữ liệu CSDL thực tế",
      icon: TrendingUp,
      color: "text-green-600 bg-green-50 border-green-200",
    },
    {
      label: "Đơn hàng hệ thống",
      value: "0 đơn",
      subtext: "0 đơn chờ duyệt",
      icon: ShoppingBag,
      color: "text-blue-600 bg-blue-50 border-blue-200",
    },
    {
      label: "Sản phẩm kinh doanh",
      value: "0 model",
      subtext: "Đang lưu trữ trong CSDL",
      icon: Package,
      color: "text-purple-600 bg-purple-50 border-purple-200",
    },
    {
      label: "Cảnh báo tồn kho",
      value: "0 máy",
      subtext: "Tồn kho dưới 5 máy",
      icon: AlertTriangle,
      color: "text-amber-600 bg-amber-50 border-amber-200",
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setAuthError("");
    try {
      const headers = getAuthHeaders();

      // 1. Fetch Orders thực tế từ CSDL
      let totalOrdersCount = 0;
      let pendingOrdersCount = 0;
      const orderRes = await fetch("/api/admin/orders?size=6", {
        headers,
        credentials: "include",
      });

      if (orderRes.status === 401 || orderRes.status === 403) {
        setAuthError(
          "Bạn chưa đăng nhập với tài khoản Quản trị viên (admin@laptop88.vn) để đối soát số liệu CSDL thực tế."
        );
      } else if (orderRes.ok) {
        const orderData = await orderRes.json();
        if (orderData?.success && orderData?.data?.items) {
          totalOrdersCount = orderData.data.totalItems ?? orderData.data.items.length;
          const mapped: DashboardOrder[] = orderData.data.items.map((item: any) => ({
            id: item.id,
            code: item.code,
            customer: item.hoTen || "Khách hàng",
            phone: item.soDT || "",
            product:
              item.items?.map((i: any) => `${i.productName} (SL: ${i.quantity})`).join(", ") ||
              "Laptop",
            total: item.totalAmount,
            payment: item.paymentMethod || "COD",
            status: item.status,
            time: item.orderDate ? new Date(item.orderDate).toLocaleDateString("vi-VN") : "Hôm nay",
          }));
          setOrders(mapped);
          pendingOrdersCount = mapped.filter(
            (o) => o.status === "Chờ thanh toán" || o.status === "Chờ xác nhận"
          ).length;
        }
      }

      // 2. Fetch Products thực tế từ CSDL
      let productCount = 0;
      let lowStockCount = 0;
      const prodRes = await fetch("/api/admin/products?size=100", {
        headers,
        credentials: "include",
      });

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (prodData?.success && prodData?.data?.items) {
          productCount = prodData.data.totalItems ?? prodData.data.items.length;
          lowStockCount = prodData.data.items.filter((p: any) => p.stock < 5).length;
        }
      }

      // 3. Fetch Thống kê Doanh thu (Hoàn tất) thực tế từ CSDL
      let revenue = 0;
      const today = new Date().toISOString().split("T")[0];
      const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

      try {
        const statRes = await fetch(
          `/api/admin/orders/statistics?type=date&startDate=${sixMonthsAgo}&endDate=${today}`,
          { headers, credentials: "include" }
        );
        if (statRes.ok) {
          const statData = await statRes.json();
          if (statData?.success && statData?.data?.totalRevenue != null) {
            revenue = Number(statData.data.totalRevenue);
          }
        }
      } catch {
        // bỏ qua
      }

      setStats([
        {
          label: "Tổng doanh thu",
          value: revenue,
          subtext: "Tính trên đơn Hoàn tất",
          icon: TrendingUp,
          color: "text-green-600 bg-green-50 border-green-200",
        },
        {
          label: "Đơn hàng hệ thống",
          value: `${totalOrdersCount} đơn`,
          subtext: `${pendingOrdersCount} đơn đang chờ duyệt`,
          icon: ShoppingBag,
          color: "text-blue-600 bg-blue-50 border-blue-200",
        },
        {
          label: "Sản phẩm kinh doanh",
          value: `${productCount} model`,
          subtext: "Đang lưu trữ trong CSDL",
          icon: Package,
          color: "text-purple-600 bg-purple-50 border-purple-200",
        },
        {
          label: "Cảnh báo tồn kho",
          value: `${lowStockCount} máy`,
          subtext: "Tồn kho dưới 5 máy",
          icon: AlertTriangle,
          color: "text-amber-600 bg-amber-50 border-amber-200",
        },
      ]);
    } catch {
      // lỗi mạng
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Bảng điều khiển quản trị
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Tổng quan số liệu kinh doanh, đơn đặt hàng và trạng thái kho Laptop88 thực tế
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors"
            title="Đồng bộ lại CSDL"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
            <span>Tải lại</span>
          </button>

          <Link
            href="/admin/thong-ke"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-bold transition-colors shadow-xs"
          >
            <span>Báo cáo doanh thu & Xuất CSV</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Auth Warning if not logged in as Admin */}
      {authError && (
        <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">
            <span className="font-bold">Cảnh báo quyền quản trị: </span>
            {authError}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between shadow-2xs"
            >
              <div>
                <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
                <div className="text-xl font-bold text-gray-900 mt-1">
                  {typeof stat.value === "number" ? formatPrice(stat.value) : stat.value}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {stat.subtext}
                </div>
              </div>
              <div
                className={`w-10 h-10 rounded-md border flex items-center justify-center shrink-0 ${stat.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Đơn hàng mới nhất</h2>
            <p className="text-xs text-gray-500">Khách đặt qua cửa hàng trực tuyến và SePay</p>
          </div>
          <Link
            href="/admin/don-hang"
            className="text-xs font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1"
          >
            <span>Xem tất cả đơn</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Mã đơn hàng</th>
                <th className="py-3 px-4">Khách hàng</th>
                <th className="py-3 px-4">Sản phẩm</th>
                <th className="py-3 px-4">Tổng tiền</th>
                <th className="py-3 px-4">Thanh toán</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    {loading ? "Đang tải dữ liệu từ CSDL..." : "Chưa có đơn hàng nào trong hệ thống"}
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.code} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-gray-900">
                      {order.code}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{order.customer}</div>
                      <div className="text-[11px] text-gray-400">{order.phone}</div>
                    </td>
                    <td className="py-3 px-4 max-w-[240px] truncate">
                      {order.product}
                    </td>
                    <td className="py-3 px-4 font-bold text-red-600">
                      {formatPrice(order.total)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                        {order.payment}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {(order.status === "Chờ thanh toán" || order.status === "Chờ xác nhận") && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3" />
                          {order.status}
                        </span>
                      )}
                      {(order.status === "Đã thanh toán" || order.status === "Đã xác nhận") && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          <CheckCircle2 className="w-3 h-3" />
                          {order.status}
                        </span>
                      )}
                      {order.status === "Đang giao" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                          <Truck className="w-3 h-3" />
                          Đang giao
                        </span>
                      )}
                      {order.status === "Hoàn tất" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Hoàn tất
                        </span>
                      )}
                      {order.status === "Đã hủy" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
                          <XCircle className="w-3 h-3" />
                          Đã hủy
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-400 text-[11px]">
                      {order.time}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

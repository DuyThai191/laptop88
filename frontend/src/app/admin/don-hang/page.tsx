"use client";

import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/utils";
import {
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Search,
  Filter,
} from "lucide-react";

interface AdminOrder {
  id: number;
  code: string;
  customer: string;
  phone: string;
  address: string;
  products: string;
  total: number;
  paymentMethod: "COD" | "VNPAY";
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
  createdAt: string;
}

const INITIAL_ORDERS: AdminOrder[] = [
  {
    id: 1,
    code: "L88-20261107-1042",
    customer: "Nguyễn Văn Tuấn",
    phone: "0912345678",
    address: "125 Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội",
    products: "Lenovo LOQ 15IRH11E (SL: 1)",
    total: 25990000,
    paymentMethod: "COD",
    status: "PENDING",
    createdAt: "07/11/2026 10:42",
  },
  {
    id: 2,
    code: "L88-20261107-1039",
    customer: "Trần Thị Mai",
    phone: "0987654321",
    address: "63 Thái Hà, Đống Đa, Hà Nội",
    products: "Dell 15 DC15250 53158LK (SL: 1)",
    total: 16990000,
    paymentMethod: "VNPAY",
    status: "CONFIRMED",
    createdAt: "07/11/2026 10:39",
  },
  {
    id: 3,
    code: "L88-20261107-1015",
    customer: "Lê Hoàng Long",
    phone: "0903123456",
    address: "87 Nguyễn Văn Lộc, Hà Đông, Hà Nội",
    products: "HP 15-FD2050WM (SL: 1)",
    total: 16990000,
    paymentMethod: "COD",
    status: "SHIPPING",
    createdAt: "07/11/2026 09:15",
  },
  {
    id: 4,
    code: "L88-20261106-0812",
    customer: "Phạm Minh Quang",
    phone: "0977889900",
    address: "34 Hồ Tùng Mậu, Cầu Giấy, Hà Nội",
    products: "MSI Modern 15 (SL: 1)",
    total: 18990000,
    paymentMethod: "COD",
    status: "COMPLETED",
    createdAt: "06/11/2026 16:30",
  },
  {
    id: 5,
    code: "L88-20261106-0745",
    customer: "Vũ Đình Nam",
    phone: "0934567890",
    address: "125 Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội",
    products: "Lenovo IdeaPad Slim 3 16IAH8 (SL: 1)",
    total: 17990000,
    paymentMethod: "VNPAY",
    status: "CANCELLED",
    createdAt: "06/11/2026 14:15",
  },
];

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: typeof Clock }
> = {
  PENDING: {
    label: "Chờ xác nhận",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: CheckCircle2,
  },
  SHIPPING: {
    label: "Đang giao hàng",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    icon: Truck,
  },
  COMPLETED: {
    label: "Hoàn tất",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Đã hủy",
    color: "bg-gray-100 text-gray-600 border-gray-200",
    icon: XCircle,
  },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ORDERS);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/admin/orders?size=50")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          const mapped: AdminOrder[] = data.data.items.map((item: any) => ({
            id: item.id,
            code: item.code,
            customer: item.customerInfo?.split("-")[0]?.trim() || "Khách hàng",
            phone: item.customerInfo?.split("-")[1]?.trim() || "",
            address: item.customerInfo?.split("-")[2]?.trim() || item.customerInfo,
            products: item.items?.map((i: any) => `${i.productName} (SL: ${i.quantity})`).join(", ") || "Laptop",
            total: item.totalAmount,
            paymentMethod: item.paymentMethod || "COD",
            status: item.status,
            createdAt: item.orderDate ? new Date(item.orderDate).toLocaleString("vi-VN") : "Hôm nay",
          }));
          setOrders(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleStatusChange = async (orderCode: string, newStatus: AdminOrder["status"]) => {
    setOrders((prev) =>
      prev.map((o) => (o.code === orderCode ? { ...o, status: newStatus } : o))
    );

    try {
      await fetch(`/api/admin/orders/${orderCode}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch {
      // ignore
    }
  };

  const filtered = orders.filter((o) => {
    if (selectedStatus !== "ALL" && o.status !== selectedStatus) return false;
    if (
      search &&
      !o.code.toLowerCase().includes(search.toLowerCase()) &&
      !o.customer.toLowerCase().includes(search.toLowerCase()) &&
      !o.phone.includes(search)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          Quản lý đơn hàng
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Theo dõi trạng thái đơn hàng, xác nhận và cập nhật tiến độ giao vận
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-gray-200 pb-2">
        <button
          onClick={() => setSelectedStatus("ALL")}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
            selectedStatus === "ALL"
              ? "bg-red-600 text-white"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          Tất cả ({orders.length})
        </button>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
          const count = orders.filter((o) => o.status === key).length;
          const isActive = selectedStatus === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedStatus(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-red-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {cfg.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã đơn, tên khách, số điện thoại..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
        </div>

        <div className="text-xs text-gray-500">
          Hiển thị: <span className="font-bold text-gray-900">{filtered.length}</span> đơn
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Mã đơn</th>
                <th className="py-3 px-4">Khách hàng</th>
                <th className="py-3 px-4">Sản phẩm</th>
                <th className="py-3 px-4">Tổng tiền</th>
                <th className="py-3 px-4">Hình thức</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Đổi trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((order) => {
                const statusMeta = STATUS_CONFIG[order.status];
                const StatusIcon = statusMeta.icon;

                return (
                  <tr key={order.code} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-red-600">
                        {order.code}
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {order.createdAt}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">
                        {order.customer}
                      </div>
                      <div className="text-[11px] text-gray-500">{order.phone}</div>
                      <div className="text-[11px] text-gray-400 truncate max-w-[200px]" title={order.address}>
                        {order.address}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-gray-700 max-w-[220px] truncate" title={order.products}>
                      {order.products}
                    </td>

                    <td className="py-3 px-4 font-bold text-gray-900">
                      {formatPrice(order.total)}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          order.paymentMethod === "VNPAY"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.paymentMethod}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold border ${statusMeta.color}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusMeta.label}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(
                            order.code,
                            e.target.value as AdminOrder["status"]
                          )
                        }
                        className="h-7 text-xs border border-gray-300 rounded px-2 bg-white text-gray-700 focus:outline-none focus:border-red-600 cursor-pointer"
                      >
                        <option value="PENDING">Chờ xác nhận</option>
                        <option value="CONFIRMED">Đã xác nhận</option>
                        <option value="SHIPPING">Đang giao hàng</option>
                        <option value="COMPLETED">Hoàn tất</option>
                        <option value="CANCELLED">Hủy đơn</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

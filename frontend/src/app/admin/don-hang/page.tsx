"use client";

import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/utils";
import {
  Search,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Eye,
  RefreshCw,
  Package,
  PackageOpen,
  X,
  CreditCard,
  User,
  MapPin,
  Phone,
  FileText,
  AlertCircle,
  Trash2,
} from "lucide-react";

export interface OrderItemDetail {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  colorName?: string;
  imageUrl?: string;
}

export interface AdminOrder {
  id: number;
  code: string;
  customer: string;
  phone: string;
  address: string;
  note?: string;
  productsSummary: string;
  items: OrderItemDetail[];
  total: number;
  paymentMethod: string;
  paymentStatus?: string;
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
  createdAt: string;
}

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
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchOrders = async () => {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/orders?size=100", {
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (res.status === 401 || res.status === 403) {
        setAuthError("Phiên đăng nhập quản trị đã hết hạn hoặc bạn không có quyền Admin.");
        setOrders([]);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data?.items) {
          const mapped: AdminOrder[] = data.data.items.map((item: any) => {
            const rawInfo = item.customerInfo || "";
            const parts = rawInfo.split(" - ");
            const customerName = parts[0]?.trim() || "Khách hàng";
            const phone = parts[1]?.trim() || "";
            const address = parts.slice(2).join(" - ").trim() || rawInfo;

            const orderItems: OrderItemDetail[] = Array.isArray(item.items)
              ? item.items.map((i: any) => ({
                  productId: i.productId,
                  productName: i.productName || "Laptop",
                  quantity: i.quantity || 1,
                  unitPrice: Number(i.unitPrice || 0),
                  totalPrice: Number(i.totalPrice || 0),
                  colorName: i.colorName || undefined,
                  imageUrl: i.imageUrl || "/images/products/dell-15.svg",
                }))
              : [];

            const summary = orderItems.length > 0
              ? orderItems
                  .map((i) => `${i.productName}${i.colorName ? ` [${i.colorName}]` : ""} (SL: ${i.quantity})`)
                  .join(", ")
              : "Sản phẩm";

            return {
              id: item.id,
              code: item.code,
              customer: customerName,
              phone: phone,
              address: address,
              note: item.note || "",
              productsSummary: summary,
              items: orderItems,
              total: Number(item.totalAmount || 0),
              paymentMethod: item.paymentMethod || "Chưa xác định",
              paymentStatus: item.paymentStatus || "PENDING",
              status: item.status || "PENDING",
              createdAt: item.orderDate
                ? new Date(item.orderDate).toLocaleString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Hôm nay",
            };
          });

          setOrders(mapped);
        } else {
          setOrders([]);
        }
      } else {
        setOrders([]);
      }
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderCode: string, newStatus: AdminOrder["status"]) => {
    // Cập nhật giao diện tức thì
    setOrders((prev) =>
      prev.map((o) => (o.code === orderCode ? { ...o, status: newStatus } : o))
    );
    if (selectedOrder && selectedOrder.code === orderCode) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }

    try {
      const res = await fetch(`/api/admin/orders/${orderCode}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        // Đồng bộ lại nếu lỗi
        fetchOrders();
      }
    } catch {
      fetchOrders();
    }
  };

  const handleDeleteOrder = async (orderCode: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn đơn hàng "${orderCode}" khỏi CSDL?`)) {
      return;
    }
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderCode}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.code !== orderCode));
        if (selectedOrder?.code === orderCode) {
          setSelectedOrder(null);
        }
      } else {
        alert("Không thể xóa đơn hàng. Vui lòng kiểm tra quyền Admin hoặc máy chủ backend.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi kết nối máy chủ để xóa đơn hàng.");
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = orders.filter((o) => {
    if (selectedStatus !== "ALL" && o.status !== selectedStatus) return false;
    if (
      search.trim() &&
      !o.code.toLowerCase().includes(search.trim().toLowerCase()) &&
      !o.customer.toLowerCase().includes(search.trim().toLowerCase()) &&
      !o.phone.includes(search.trim())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Package className="w-5 h-5 text-red-600" />
            <span>Quản lý đơn hàng</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Dữ liệu đơn hàng thực tế đồng bộ trực tiếp từ CSDL MySQL (`DonHang` & `ChiTietDH`)
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors self-start sm:self-auto"
          title="Tải lại đơn hàng từ CSDL"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-gray-500 ${loading ? "animate-spin" : ""}`} />
          <span>Đồng bộ CSDL</span>
        </button>
      </div>

      {/* Thông báo lỗi phân quyền nếu có */}
      {authError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{authError} Vui lòng đăng nhập bằng tài khoản Quản trị viên (Admin).</span>
        </div>
      )}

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
            name="search"
            maxLength={100}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã đơn, tên khách, số điện thoại..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
        </div>

        <div className="text-xs text-gray-500">
          Hiển thị: <span className="font-bold text-gray-900">{filtered.length}</span> / {orders.length} đơn
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-red-600" />
            <span>Đang tải danh sách đơn hàng thực tế từ MySQL...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-500 flex flex-col items-center justify-center gap-2">
            <PackageOpen className="w-10 h-10 text-gray-300" />
            <span className="font-semibold text-gray-700">Chưa có đơn hàng nào trong hệ thống</span>
            <span className="text-[11px] text-gray-400">
              Đơn hàng được khách đặt tại trang thanh toán sẽ xuất hiện trực tiếp tại đây.
            </span>
          </div>
        ) : (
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
                  <th className="py-3 px-4 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((order) => {
                  const statusMeta = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
                  const StatusIcon = statusMeta.icon;

                  return (
                    <tr key={order.code} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="font-mono font-bold text-red-600 hover:underline cursor-pointer text-left"
                          title="Bấm để xem chi tiết đơn hàng"
                        >
                          {order.code}
                        </button>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {order.createdAt}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-900">
                          {order.customer}
                        </div>
                        {order.phone && (
                          <div className="text-[11px] text-gray-500">{order.phone}</div>
                        )}
                        <div className="text-[11px] text-gray-400 truncate max-w-[200px]" title={order.address}>
                          {order.address}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-gray-700 max-w-[240px] truncate" title={order.productsSummary}>
                        {order.productsSummary}
                      </td>

                      <td className="py-3 px-4 font-bold text-gray-900">
                        {formatPrice(order.total)}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            order.paymentMethod.toUpperCase() === "SEPAY"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : order.paymentMethod.toUpperCase() === "VNPAY"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-gray-100 text-gray-700 border border-gray-200"
                          }`}
                        >
                          {order.paymentMethod.toUpperCase() === "SEPAY"
                            ? "SePay"
                            : order.paymentMethod.toUpperCase() === "VNPAY"
                            ? "VNPay"
                            : order.paymentMethod}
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

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                            title="Xem chi tiết đơn hàng"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(
                                order.code,
                                e.target.value as AdminOrder["status"]
                              )
                            }
                            className="h-7 text-xs border border-gray-300 rounded px-1.5 bg-white text-gray-700 focus:outline-none focus:border-red-600 cursor-pointer"
                          >
                            <option value="PENDING">Chờ xác nhận</option>
                            <option value="CONFIRMED">Đã xác nhận</option>
                            <option value="SHIPPING">Đang giao hàng</option>
                            <option value="COMPLETED">Hoàn tất</option>
                            <option value="CANCELLED">Hủy đơn</option>
                          </select>

                          <button
                            onClick={() => handleDeleteOrder(order.code)}
                            disabled={actionLoading}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="Xóa đơn hàng này khỏi CSDL"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Chi tiết đơn hàng */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-red-600" />
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    Chi tiết đơn hàng: <span className="font-mono text-red-600">{selectedOrder.code}</span>
                  </h2>
                  <p className="text-[11px] text-gray-500">Đặt lúc: {selectedOrder.createdAt}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Thông tin người nhận */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50 rounded-md border border-gray-200">
                <div className="space-y-1">
                  <div className="text-[11px] text-gray-500 font-semibold flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    <span>Người nhận hàng:</span>
                  </div>
                  <div className="font-bold text-gray-900">{selectedOrder.customer}</div>
                  {selectedOrder.phone && (
                    <div className="text-gray-600 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{selectedOrder.phone}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] text-gray-500 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>Địa chỉ giao hàng:</span>
                  </div>
                  <div className="text-gray-800 leading-relaxed">{selectedOrder.address}</div>
                </div>

                {selectedOrder.note && (
                  <div className="sm:col-span-2 pt-2 border-t border-gray-200 text-gray-600 flex items-start gap-1">
                    <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                    <span>Ghi chú của khách: <em>&quot;{selectedOrder.note}&quot;</em></span>
                  </div>
                )}
              </div>

              {/* Danh sách sản phẩm trong đơn */}
              <div>
                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-red-600" />
                  <span>Danh sách sản phẩm ({selectedOrder.items.length})</span>
                </h3>

                <div className="border border-gray-200 rounded-md overflow-hidden divide-y divide-gray-100">
                  {selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between gap-3 bg-white">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded flex items-center justify-center shrink-0 p-1">
                            <img src={item.imageUrl} alt={item.productName} className="max-w-full max-h-full object-contain" />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{item.productName}</div>
                            {item.colorName && (
                              <div className="text-[11px] text-amber-700 font-medium">
                                Màu sắc: {item.colorName}
                              </div>
                            )}
                            <div className="text-[11px] text-gray-500">
                              Đơn giá: {formatPrice(item.unitPrice)} × {item.quantity}
                            </div>
                          </div>
                        </div>

                        <div className="font-bold text-gray-900 text-right">
                          {formatPrice(item.totalPrice || item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      {selectedOrder.productsSummary}
                    </div>
                  )}
                </div>
              </div>

              {/* Thanh toán & Tổng tiền */}
              <div className="p-3 bg-red-50/50 border border-red-100 rounded-md flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-red-600" />
                  <div>
                    <span className="font-semibold text-gray-800">Phương thức: </span>
                    <span className="font-bold text-red-700">{selectedOrder.paymentMethod}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-gray-500 mr-2">Tổng thanh toán:</span>
                  <span className="text-base font-black text-red-600">{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              {/* Thay đổi trạng thái trong modal */}
              <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
                <span className="text-gray-600 font-semibold">Cập nhật tiến độ đơn hàng:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedOrder.code,
                      e.target.value as AdminOrder["status"]
                    )
                  }
                  className="h-8 text-xs border border-gray-300 rounded px-2.5 bg-white text-gray-800 font-semibold focus:outline-none focus:border-red-600 cursor-pointer"
                >
                  <option value="PENDING">Chờ xác nhận</option>
                  <option value="CONFIRMED">Đã xác nhận</option>
                  <option value="SHIPPING">Đang giao hàng</option>
                  <option value="COMPLETED">Hoàn tất</option>
                  <option value="CANCELLED">Hủy đơn</option>
                </select>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDeleteOrder(selectedOrder.code)}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 rounded text-xs font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Xóa đơn hàng này</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-1.5 bg-gray-800 hover:bg-gray-900 text-white rounded text-xs font-semibold transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

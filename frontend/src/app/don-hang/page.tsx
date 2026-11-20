"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Search,
  ChevronRight,
  AlertTriangle,
  RotateCcw,
  ShoppingBag,
  ExternalLink,
  MapPin,
  Phone,
  User,
  CreditCard,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import apiClient from "@/lib/api-client";

interface OrderItem {
  productId: number;
  productName: string;
  productSlug?: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
}

interface Order {
  id: number;
  code: string;
  customerInfo: string;
  note?: string;
  orderDate: string;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
  paymentMethod?: string;
  paymentStatus?: string;
  items: OrderItem[];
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

const TABS = [
  { id: "ALL", label: "Tất cả đơn" },
  { id: "PENDING", label: "Chờ xác nhận" },
  { id: "CONFIRMED", label: "Đã xác nhận" },
  { id: "SHIPPING", label: "Đang giao" },
  { id: "COMPLETED", label: "Hoàn tất" },
  { id: "CANCELLED", label: "Đã hủy" },
];

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [selectedTab, setSelectedTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);
  const [repayingCode, setRepayingCode] = useState<string | null>(null);
  const [confirmModalCode, setConfirmModalCode] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [selectedTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url =
        selectedTab === "ALL"
          ? "/api/orders?size=50"
          : `/api/orders?status=${selectedTab}&size=50`;

      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
      });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        setOrders([]);
        setIsLoggedIn(false);
        window.location.replace("/dang-nhap?redirect=/don-hang");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data?.items) {
          setOrders(data.data.items);
        } else {
          setOrders([]);
        }
      }
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (code: string) => {
    setCancellingCode(code);
    try {
      const res = await fetch(`/api/orders/${code}/cancel`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        // Cập nhật trạng thái tại chỗ
        setOrders((prev) =>
          prev.map((o) => (o.code === code ? { ...o, status: "CANCELLED" } : o))
        );
        setConfirmModalCode(null);
      } else {
        alert(data?.message || "Không thể hủy đơn hàng này.");
      }
    } catch {
      alert("Đã xảy ra lỗi khi gửi yêu cầu hủy đơn.");
    } finally {
      setCancellingCode(null);
    }
  };

  const handleRepayOrder = async (code: string) => {
    if (!code) return;
    setRepayingCode(code);
    try {
      // Gọi lại /api/payments/sepay/create để backend sinh invoice_number mới và PaymentTransaction mới
      const sepayRes: any = await apiClient.post("/payments/sepay/create", {
        orderCode: code,
      });

      const checkoutUrl = sepayRes?.data?.checkoutUrl;
      const fields = sepayRes?.data?.fields;

      if (sepayRes?.success && checkoutUrl && fields) {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = checkoutUrl;
        form.style.display = "none";

        Object.entries(fields).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(value ?? "");
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        throw new Error(sepayRes?.message || "Không thể khởi tạo lại giao dịch SePay.");
      }
    } catch (err: any) {
      alert(err?.message || "Đã có lỗi xảy ra khi tạo liên kết thanh toán lại.");
      setRepayingCode(null);
    }
  };

  const parseCustomerInfo = (info: string) => {
    if (!info) return { name: "Khách hàng", phone: "", address: "" };
    const parts = info.split("-").map((s) => s.trim());
    return {
      name: parts[0] || "Khách hàng",
      phone: parts[1] || "",
      address: parts.slice(2).join(" - ") || parts[0],
    };
  };

  const filteredOrders = orders.filter((order) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchCode = order.code?.toLowerCase().includes(q);
    const matchProduct = order.items?.some((i) =>
      i.productName?.toLowerCase().includes(q)
    );
    return matchCode || matchProduct;
  });

  if (!isLoggedIn) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-gray-200 rounded-md p-8 shadow-xs">
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-2">
            Đăng nhập để xem đơn hàng
          </h1>
          <p className="text-xs text-gray-500 mb-6 max-w-md mx-auto">
            Vui lòng đăng nhập tài khoản Laptop88 để theo dõi lịch sử mua hàng, tiến độ vận chuyển và xử lý các yêu cầu bảo hành.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dang-nhap?redirect=/don-hang"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md transition-colors"
            >
              Đăng nhập ngay
            </Link>
            <Link
              href="/"
              className="px-5 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-5">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">
          Trang chủ
        </Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="font-semibold text-gray-800">Đơn hàng của tôi</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Đơn hàng của tôi
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Quản lý và theo dõi tiến độ các đơn hàng bạn đã mua tại hệ thống Laptop88
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo mã đơn hoặc tên máy..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
          />
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 mb-5 border-b border-gray-200 pb-2 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              selectedTab === tab.id
                ? "bg-gray-900 text-white font-semibold"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white border border-gray-200 rounded-md p-12 text-center text-xs text-gray-500 space-y-2">
          <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div>Đang tải danh sách đơn hàng...</div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-md p-12 text-center text-xs text-gray-600 space-y-3 shadow-xs">
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="text-base font-bold text-gray-900">
            {searchQuery
              ? `Không tìm thấy đơn hàng khớp với "${searchQuery}"`
              : "Bạn chưa có đơn hàng nào ở mục này"}
          </div>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Khám phá hàng loạt mẫu laptop văn phòng, gaming và đồ họa chính hãng giá tốt tại Laptop88 ngay hôm nay.
          </p>
          <div className="pt-2">
            <Link
              href="/laptop"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md text-xs transition-colors"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Khám phá laptop ngay</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const statusInfo = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
            const StatusIcon = statusInfo.icon;
            const customer = parseCustomerInfo(order.customerInfo);

            return (
              <div
                key={order.id}
                className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-xs hover:border-gray-300 transition-colors"
              >
                {/* Order Header */}
                <div className="bg-gray-50/70 px-4 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-gray-900 text-sm">
                      {order.code}
                    </span>
                    <span className="text-gray-400">|</span>
                    <span className="text-gray-500">
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleString("vi-VN")
                        : "---"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Payment Badge */}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                      <CreditCard className="w-3 h-3 text-gray-500" />
                      <span>
                        {order.paymentMethod
                          ? order.paymentMethod.toUpperCase() === "SEPAY"
                            ? "SePay"
                            : order.paymentMethod.toUpperCase() === "VNPAY"
                            ? "VNPay"
                            : order.paymentMethod
                          : "Chưa xác định"}
                      </span>
                      {(order.paymentStatus === "SUCCESS" || order.paymentStatus === "PAID") && (
                        <span className="text-green-700 font-bold ml-1">
                          (Đã thanh toán)
                        </span>
                      )}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold border ${statusInfo.color}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{statusInfo.label}</span>
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="p-4 divide-y divide-gray-100">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-14 h-14 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-center shrink-0 overflow-hidden p-1">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.productName}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <Package className="w-6 h-6 text-gray-300" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 text-sm line-clamp-1 hover:text-red-600">
                              {item.productName}
                            </div>
                            <div className="text-[11px] text-gray-500 mt-0.5">
                              Số lượng: <span className="font-semibold text-gray-700">{item.quantity}</span>
                              <span className="mx-2 text-gray-300">•</span>
                              Đơn giá: <span className="text-gray-700">{formatPrice(item.unitPrice)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-gray-900 text-sm">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-gray-400 py-2">
                      Sản phẩm theo đơn hàng
                    </div>
                  )}
                </div>

                {/* Shipping & Recipient Details */}
                <div className="bg-gray-50/40 px-4 py-2.5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-600">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="font-semibold text-gray-800">
                        {customer.name}
                      </span>
                    </div>
                    {customer.phone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="max-w-md truncate">{customer.address}</span>
                      </div>
                    )}
                  </div>

                  {order.note && (
                    <div className="text-gray-500 italic">
                      Ghi chú: {order.note}
                    </div>
                  )}
                </div>

                {/* Order Footer Actions */}
                <div className="px-4 py-3 bg-white border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-gray-500">Tổng thanh toán:</span>
                    <span className="text-base font-black text-red-600">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                    {/* Nút Thanh toán lại (chỉ khi SePay, chưa thanh toán và PENDING) */}
                    {order.status === "PENDING" &&
                      order.paymentMethod?.toUpperCase() === "SEPAY" &&
                      order.paymentStatus !== "SUCCESS" &&
                      order.paymentStatus !== "PAID" && (
                        <button
                          type="button"
                          onClick={() => handleRepayOrder(order.code)}
                          disabled={repayingCode === order.code || cancellingCode === order.code}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {repayingCode === order.code ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Đang kết nối...</span>
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Thanh toán lại</span>
                            </>
                          )}
                        </button>
                      )}

                    {/* Nút hủy đơn (chỉ khi PENDING) */}
                    {order.status === "PENDING" && (
                      <button
                        onClick={() => setConfirmModalCode(order.code)}
                        disabled={cancellingCode === order.code || repayingCode === order.code}
                        className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 font-semibold text-xs rounded-md transition-colors cursor-pointer"
                      >
                        Hủy đơn hàng
                      </button>
                    )}

                    <Link
                      href="/laptop"
                      className="px-3.5 py-1.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs rounded-md inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Mua thêm</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Order Confirm Modal */}
      {confirmModalCode && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md max-w-sm w-full p-5 border border-gray-200 shadow-xl space-y-4 animate-in fade-in">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Xác nhận hủy đơn hàng?
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Bạn có chắc muốn hủy đơn hàng{" "}
                  <span className="font-mono font-bold text-gray-800">
                    {confirmModalCode}
                  </span>
                  ? Sau khi hủy, hệ thống sẽ tự động hoàn lại tồn kho sản phẩm.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setConfirmModalCode(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors cursor-pointer"
              >
                Giữ đơn
              </button>
              <button
                onClick={() => handleCancelOrder(confirmModalCode)}
                disabled={cancellingCode === confirmModalCode}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors cursor-pointer"
              >
                {cancellingCode === confirmModalCode
                  ? "Đang hủy..."
                  : "Đồng ý hủy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

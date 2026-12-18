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
import {
  ORDER_FILTER_TABS,
  OrderFilterTabId,
  formatPaymentMethodLabel,
  getOrderStatusBadgeColor,
  getOrderStatusLabel,
  isSepayPayment,
  matchesOrderFilterTab,
} from "@/lib/order-status";

interface OrderItem {
  productId: number;
  colorId?: number;
  colorName?: string;
  productName: string;
  productSlug?: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
}

interface Order {
  id: number;
  code: string;
  hoTen: string;
  soDT: string;
  diaChi: string;
  note?: string;
  orderDate: string;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
  paymentMethod?: string;
  paymentStatus?: string;
  latestPaymentStatus?: string;
  items: OrderItem[];
}

const STATUS_ICONS: Record<string, typeof Clock> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle2,
  SHIPPING: Truck,
  COMPLETED: CheckCircle2,
  CANCELLED: XCircle,
};

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [selectedTab, setSelectedTab] = useState<OrderFilterTabId>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);
  const [repayingCode, setRepayingCode] = useState<string | null>(null);
  const [confirmModalCode, setConfirmModalCode] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const res = await fetch("/api/orders?size=100", {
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
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const res = await fetch(`/api/orders/${code}/cancel`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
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

  const handleRepayOrder = (code: string) => {
    if (!code) return;
    setRepayingCode(code);
    router.push(`/thanh-toan/ket-qua?code=${encodeURIComponent(code)}&repay=1`);
  };

  const filteredOrders = orders.filter((order) => {
    if (!matchesOrderFilterTab(order, selectedTab)) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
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
            name="orderSearch"
            maxLength={100}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo mã đơn hoặc tên máy..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
          />
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 mb-5 border-b border-gray-200 pb-2 overflow-x-auto">
        {ORDER_FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${selectedTab === tab.id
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
            const StatusIcon = STATUS_ICONS[order.status] || Clock;
            const statusLabel = getOrderStatusLabel(order.status, order.paymentMethod);
            const statusColor = getOrderStatusBadgeColor(order.status);
            const isSepay = isSepayPayment(order.paymentMethod);
            const hasPaidSuccess =
              order.paymentStatus === "SUCCESS" ||
              order.paymentStatus === "PAID" ||
              order.latestPaymentStatus === "SUCCESS";
            const isQrExpired =
              isSepay &&
              order.status === "PENDING" &&
              (order.latestPaymentStatus === "EXPIRED" || order.paymentStatus === "EXPIRED");
            const isCancelledUnpaidSepay =
              isSepay && order.status === "CANCELLED" && !hasPaidSuccess;
            const orderTimestamp = order.orderDate ? new Date(order.orderDate).getTime() : NaN;
            const isAutoCancelledOver24h =
              Number.isFinite(orderTimestamp) &&
              Date.now() - orderTimestamp > TWENTY_FOUR_HOURS_MS;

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
                      <span>{formatPaymentMethodLabel(order.paymentMethod)}</span>
                      {hasPaidSuccess && (
                        <span className="text-green-700 font-bold ml-1">
                          (Đã thanh toán)
                        </span>
                      )}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold border ${statusColor}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{statusLabel}</span>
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
                              {item.colorName && (
                                <>
                                  Màu: <span className="font-semibold text-gray-700">{item.colorName}</span>
                                  <span className="mx-2 text-gray-300">•</span>
                                </>
                              )}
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
                        {order.hoTen || "Khách hàng"}
                      </span>
                    </div>
                    {order.soDT && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{order.soDT}</span>
                      </div>
                    )}
                    {order.diaChi && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="max-w-md truncate">{order.diaChi}</span>
                      </div>
                    )}
                  </div>

                  {order.note && (
                    <div className="text-gray-500 italic">
                      Ghi chú: {order.note}
                    </div>
                  )}
                </div>

                {/* QR Expiration & Cancelled Stock Release Notices */}
                {isQrExpired && (
                  <div className="px-4 py-2.5 bg-white border-t border-gray-100">
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-3 py-2 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        Phiên giao dịch QR đã hết hạn (quá 15 phút). Đơn hàng vẫn ở trạng thái Chờ thanh toán và được giữ tồn kho, vui lòng nhấn Thanh toán lại trước khi tự động hủy sau 24 giờ.
                      </span>
                    </div>
                  </div>
                )}

                {isCancelledUnpaidSepay && (
                  <div className="px-4 py-2.5 bg-white border-t border-gray-100">
                    <div className="bg-gray-50 border border-gray-200 text-gray-600 text-sm rounded-lg px-3 py-2 flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                      <span>
                        {isAutoCancelledOver24h
                          ? "Đơn hàng đã tự động hủy do quá thời gian chờ thanh toán 24 giờ; số lượng sản phẩm đã được hoàn lại vào kho."
                          : "Đơn hàng đã hủy; số lượng sản phẩm đã được hoàn lại vào kho."}
                      </span>
                    </div>
                  </div>
                )}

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

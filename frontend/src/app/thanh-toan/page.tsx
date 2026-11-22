"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Truck,
  ShieldCheck,
  ChevronLeft,
  Loader2,
  AlertCircle,
  QrCode,
  MapPin,
  FileText,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import apiClient from "@/lib/api-client";
import { OrderDTO } from "@/types";
import SepayRedirectScreen from "@/components/payment/SepayRedirectScreen";

interface OrderCartItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl?: string;
}

export default function CheckoutPage() {
  // Địa chỉ mặc định từ tài khoản đang đăng nhập
  const [defaultFullName, setDefaultFullName] = useState("");
  const [defaultPhone, setDefaultPhone] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("125 Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội");

  // Chế độ chọn địa chỉ: "default" (mặc định) | "new" (thêm địa chỉ đặt hàng)
  const [addressMode, setAddressMode] = useState<"default" | "new">("default");
  const [newFullName, setNewFullName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newEmail, setNewEmail] = useState("");

  // Ghi chú dùng chung cho cả 2 lựa chọn địa chỉ
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "SEPAY">("SEPAY");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderDTO | null>(null);
  const [showSepayRedirect, setShowSepayRedirect] = useState(false);
  const [orderCode, setOrderCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<OrderCartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    name: string;
    discountPercent: number;
    discountAmount: number;
  } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadCheckoutData = async () => {
      try {
        const [userRes, cartRes] = await Promise.all([
          apiClient.get("/users/me"),
          apiClient.get("/cart"),
        ]);

        if (cancelled) return;

        if (userRes?.success && userRes?.data) {
          if (userRes.data.fullName) setDefaultFullName(userRes.data.fullName);
          if (userRes.data.phone) setDefaultPhone(userRes.data.phone);
          if (userRes.data.address) setDefaultAddress(userRes.data.address);
        }

        if (cartRes?.success && cartRes?.data?.items) {
          setCartItems(cartRes.data.items);
          setTotalAmount(Number(cartRes.data.totalAmount || 0));
        }

        // Khôi phục mã khuyến mãi đã áp dụng từ trang Giỏ hàng (sessionStorage)
        try {
          const savedPromo = sessionStorage.getItem("applied_promotion");
          if (savedPromo) {
            const parsed = JSON.parse(savedPromo);
            if (parsed?.code && typeof parsed.discountAmount === "number") {
              setAppliedPromo(parsed);
            }
          }
        } catch {
          // ignore
        }

        setAuthChecked(true);
      } catch (err: any) {
        if (cancelled) return;
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          setCartItems([]);
          window.location.replace("/dang-nhap?redirect=/thanh-toan");
          return;
        }
        setAuthChecked(true);
      }
    };

    loadCheckoutData();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeFullName = addressMode === "new" ? newFullName : defaultFullName;
  const activePhone = addressMode === "new" ? newPhone : defaultPhone;
  const activeAddress = addressMode === "new" ? newAddress : defaultAddress;

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (addressMode === "new") {
      if (!newFullName.trim() || !newPhone.trim() || !newAddress.trim() || !newEmail.trim()) {
        setErrorMessage("Vui lòng nhập đầy đủ Họ tên, SĐT, Địa chỉ và Email cho địa chỉ đặt hàng mới.");
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newEmail.trim())) {
        setErrorMessage("Địa chỉ Email không đúng định dạng. Vui lòng kiểm tra lại.");
        return;
      }
    } else if (!defaultFullName.trim() || !defaultPhone.trim() || !defaultAddress.trim()) {
      setErrorMessage("Thông tin địa chỉ mặc định chưa đầy đủ. Vui lòng chọn 'Thêm địa chỉ đặt hàng' để nhập thông tin giao hàng.");
      return;
    }

    setIsSubmitting(true);

    try {
      const customerInfo = `${activeFullName.trim()} - ${activePhone.trim()} - ${activeAddress.trim()}`;

      // Bước 1: Gọi POST /api/orders để tạo đơn hàng PENDING
      const orderRes: any = await apiClient.post("/orders", {
        customerInfo,
        note,
        paymentMethod,
      });

      const orderData: OrderDTO = orderRes?.data;
      const createdCode = orderData?.code;

      if (!createdCode) {
        throw new Error(orderRes?.message || "Không thể tạo mã đơn hàng. Vui lòng thử lại.");
      }

      setOrderCode(createdCode);
      setCreatedOrder(orderData);
      sessionStorage.removeItem("applied_promotion");
      // Backend đã xóa giỏ hàng sau khi tạo đơn, đồng bộ lại badge giỏ hàng trên Header
      window.dispatchEvent(new Event("cart-updated"));

      // Màn hình 1: Hiển thị "Đặt hàng thành công" (không redirect ngay sang SePay)
      setIsSuccess(true);
      setIsSubmitting(false);
    } catch (err: any) {
      const msg = err?.message || "Đã xảy ra lỗi trong quá trình đặt hàng. Vui lòng thử lại.";
      setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-gray-500">
        <Loader2 className="w-6 h-6 text-red-600 animate-spin mx-auto mb-2" />
        Đang kiểm tra phiên đăng nhập và tải thông tin thanh toán...
      </div>
    );
  }

  // Màn hình 2: Đang chuyển sang cổng thanh toán SePay
  if (showSepayRedirect && orderCode) {
    return (
      <SepayRedirectScreen
        orderCode={orderCode}
        initialAmount={createdOrder?.totalAmount ?? totalAmount}
      />
    );
  }

  // Màn hình 1: Đặt hàng thành công
  if (isSuccess) {
    const formattedDate = createdOrder?.orderDate
      ? new Date(createdOrder.orderDate).toLocaleString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : new Date().toLocaleString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

    const displayTotal = createdOrder?.totalAmount ?? totalAmount;

    if (paymentMethod === "SEPAY") {
      return (
        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 text-center">
            <div className="w-14 h-14 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-1.5">Đặt hàng thành công</h1>
            <p className="text-xs text-gray-600 mb-6">
              Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được ghi nhận
            </p>

            {/* Bảng 5 dòng */}
            <div className="bg-gray-50 border border-gray-200 rounded-md divide-y divide-gray-200 text-xs text-left mb-5">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-gray-500">Mã đơn hàng</span>
                <span className="font-mono font-bold text-gray-900">{orderCode}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-gray-500">Ngày đặt</span>
                <span className="font-medium text-gray-900">{formattedDate}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-gray-500">Phương thức thanh toán</span>
                <span className="font-semibold text-gray-900">SePay</span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-gray-500">Tổng tiền</span>
                <span className="font-bold text-red-600">{formatPrice(displayTotal)}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-gray-500">Trạng thái</span>
                <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-semibold text-[11px]">
                  Chờ thanh toán
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-600 mb-4">
              Bạn hãy thanh toán để hoàn tất đơn hàng này
            </p>

            <button
              type="button"
              onClick={() => setShowSepayRedirect(true)}
              className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Thanh toán trực tuyến</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="bg-white border border-gray-200 rounded-md p-8">
          <div className="w-14 h-14 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Đặt hàng thành công</h1>
          <p className="text-xs text-gray-600 mb-4 leading-relaxed">
            Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được ghi nhận.
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded p-2.5 font-mono font-bold text-red-600 text-sm mb-5">
            {orderCode}
          </div>
          <p className="text-xs text-gray-500 mb-6">
            Đơn hàng đã được lưu với phương thức{" "}
            <span className="font-semibold text-gray-800">Thanh toán khi nhận hàng (COD)</span>.
            Nhân viên chăm sóc khách hàng sẽ liên hệ xác nhận tới số điện thoại{" "}
            <span className="font-semibold text-gray-800">{activePhone}</span>.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/don-hang"
              className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md transition-colors"
            >
              Theo dõi đơn hàng của bạn
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-4">
        <Link
          href="/gio-hang"
          className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-red-600"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Quay lại giỏ hàng</span>
        </Link>
      </div>

      <h1 className="text-xl font-bold text-gray-900 mb-5">Thanh toán đơn hàng</h1>

      {errorMessage && (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-md text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleOrder} className="grid grid-cols-12 gap-6">
        {/* Left Form (7 cols) */}
        <div className="col-span-12 lg:col-span-7 space-y-5">
          {/* Section 1: Thông tin giao hàng */}
          <div className="bg-white border border-gray-200 rounded-md p-4 space-y-4">
            <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100">
              1. Thông tin giao hàng
            </h2>

            {/* 1.1. Địa chỉ nhận hàng (mặc định từ tài khoản) */}
            <div>
              <div className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                <span>Địa chỉ nhận hàng</span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setAddressMode("default");
                  if (errorMessage) setErrorMessage(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setAddressMode("default");
                    if (errorMessage) setErrorMessage(null);
                  }
                }}
                className={`p-3.5 border rounded-md cursor-pointer transition-colors ${
                  addressMode === "default"
                    ? "border-red-600 bg-red-50/40"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="shippingAddressMode"
                    value="default"
                    checked={addressMode === "default"}
                    onChange={() => {
                      setAddressMode("default");
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="mt-0.5 text-red-600 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="font-bold text-gray-900 truncate">
                        {defaultFullName || "Khách hàng"}
                        {defaultPhone ? (
                          <span className="font-normal text-gray-500"> · {defaultPhone}</span>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded">
                        Mặc định
                      </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{defaultAddress}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 1.2. Thêm địa chỉ đặt hàng */}
            <div
              onClick={() => setAddressMode("new")}
              className={`border rounded-md p-3.5 transition-colors ${
                addressMode === "new"
                  ? "border-red-600 bg-red-50/20"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              <label className="flex items-center gap-2.5 text-xs font-semibold text-gray-800 cursor-pointer mb-3">
                <input
                  type="radio"
                  name="shippingAddressMode"
                  value="new"
                  checked={addressMode === "new"}
                  onChange={() => {
                    setAddressMode("new");
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="text-red-600 cursor-pointer"
                />
                <span>Thêm địa chỉ đặt hàng</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Họ tên {addressMode === "new" && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    required={addressMode === "new"}
                    value={newFullName}
                    onFocus={() => setAddressMode("new")}
                    onChange={(e) => {
                      setAddressMode("new");
                      setNewFullName(e.target.value);
                    }}
                    placeholder="Nguyễn Văn A"
                    className="w-full h-9 px-3 border border-gray-200 rounded-md bg-white focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    SĐT {addressMode === "new" && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="tel"
                    required={addressMode === "new"}
                    value={newPhone}
                    onFocus={() => setAddressMode("new")}
                    onChange={(e) => {
                      setAddressMode("new");
                      setNewPhone(e.target.value);
                    }}
                    placeholder="0987654321"
                    className="w-full h-9 px-3 border border-gray-200 rounded-md bg-white focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">
                    Địa chỉ {addressMode === "new" && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    required={addressMode === "new"}
                    value={newAddress}
                    onFocus={() => setAddressMode("new")}
                    onChange={(e) => {
                      setAddressMode("new");
                      setNewAddress(e.target.value);
                    }}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
                    className="w-full h-9 px-3 border border-gray-200 rounded-md bg-white focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">
                    Email {addressMode === "new" && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="email"
                    required={addressMode === "new"}
                    value={newEmail}
                    onFocus={() => setAddressMode("new")}
                    onChange={(e) => {
                      setAddressMode("new");
                      setNewEmail(e.target.value);
                    }}
                    placeholder="example@gmail.com"
                    className="w-full h-9 px-3 border border-gray-200 rounded-md bg-white focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Khối Ghi chú riêng, dùng chung cho cả 2 lựa chọn địa chỉ */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <label className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-red-600" />
              <span>Ghi chú</span>
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Giao vào giờ hành chính, gọi trước khi giao..."
              className="w-full p-2.5 text-xs border border-gray-200 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600 resize-none"
            />
          </div>

          {/* Section 2: Payment Method */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3">
              2. Phương thức thanh toán
            </h2>

            <div className="space-y-2.5 text-xs">
              {/* Option 1: COD */}
              <label
                className={`flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors ${
                  paymentMethod === "COD"
                    ? "border-red-600 bg-red-50/40"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="mt-1 text-red-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-gray-900">
                    <Truck className="w-4 h-4 text-gray-700" />
                    <span>Thanh toán khi nhận hàng (COD)</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Quý khách thanh toán bằng tiền mặt trực tiếp cho nhân viên giao hàng sau khi đã kiểm tra máy.
                  </p>
                </div>
              </label>

              {/* Option 2: SePay */}
              <label
                className={`flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors ${
                  paymentMethod === "SEPAY"
                    ? "border-red-600 bg-red-50/40"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="SEPAY"
                  checked={paymentMethod === "SEPAY"}
                  onChange={() => setPaymentMethod("SEPAY")}
                  className="mt-1 text-red-600"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-gray-900">
                      <QrCode className="w-4 h-4 text-red-600" />
                      <span>Cổng thanh toán trực tuyến SePay (Sandbox)</span>
                    </div>
                    <span className="text-[10px] font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded">
                      Khuyên dùng
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Quét mã VietQR chuyển khoản ngân hàng tự động xác nhận trong 3 giây, hỗ trợ Napas247 và thẻ ngân hàng.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Summary (5 cols) */}
        <div className="col-span-12 lg:col-span-5">
          <div className="bg-white border border-gray-200 rounded-md p-4 sticky top-20">
            <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3">
              Thông tin đơn hàng ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} sản phẩm)
            </h2>

            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 text-xs">
                  <div className="w-12 aspect-square bg-gray-50 border border-gray-100 rounded flex items-center justify-center shrink-0 overflow-hidden p-1">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-gray-400">Ảnh SP</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-gray-900 truncate text-xs">
                      {item.productName}
                    </div>
                    <div className="text-[11px] text-gray-500">Số lượng: {item.quantity}</div>
                    <div className="text-xs font-black text-red-600 mt-0.5">
                      {formatPrice(item.unitPrice)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs border-t border-gray-100 pt-3 mb-5">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính:</span>
                <span className="font-semibold text-gray-900">{formatPrice(totalAmount)}</span>
              </div>
              {appliedPromo && appliedPromo.discountAmount > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Khuyến mãi ({appliedPromo.name}):</span>
                  <span className="font-semibold text-green-600">
                    -{formatPrice(Math.min(appliedPromo.discountAmount, totalAmount))}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển:</span>
                <span className="font-semibold text-green-600">Miễn phí (Toàn quốc)</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Tổng thanh toán:</span>
                <span className="text-base text-red-600 font-black">
                  {formatPrice(
                    Math.max(
                      0,
                      totalAmount -
                        (appliedPromo ? Math.min(appliedPromo.discountAmount, totalAmount) : 0)
                    )
                  )}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xử lý đơn hàng...</span>
                </>
              ) : paymentMethod === "SEPAY" ? (
                "Xác nhận & Thanh toán SePay"
              ) : (
                "Xác nhận đặt hàng"
              )}
            </button>

            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
              <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
              <span>Giao dịch bảo mật 100% tại Laptop88</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

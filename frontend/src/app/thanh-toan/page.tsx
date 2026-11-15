"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Truck, ShieldCheck, ChevronLeft } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface OrderCartItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl?: string;
}

export default function CheckoutPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("125 Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "VNPAY">("COD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderCode, setOrderCode] = useState("");
  const [cartItems, setCartItems] = useState<OrderCartItem[]>([
    {
      productId: 1,
      productName: "Dell 15 DC15250 53158LK (Intel Core i5-1334U)",
      quantity: 1,
      unitPrice: 16990000,
      totalPrice: 16990000,
      imageUrl: "/images/products/dell-15.svg",
    },
  ]);
  const [totalAmount, setTotalAmount] = useState<number>(16990000);

  useEffect(() => {
    // 1. Tải thông tin người dùng nếu đã đăng nhập
    fetch("/api/users/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data) {
          if (data.data.fullName) setFullName(data.data.fullName);
          if (data.data.phone) setPhone(data.data.phone);
        } else {
          setFullName("Nguyễn Văn A");
          setPhone("0987654321");
        }
      })
      .catch(() => {
        setFullName("Nguyễn Văn A");
        setPhone("0987654321");
      });

    // 2. Tải giỏ hàng thực tế từ backend
    fetch("/api/cart")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          setCartItems(data.data.items);
          setTotalAmount(data.data.totalAmount);
        }
      })
      .catch(() => {});
  }, []);

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const customerInfo = `${fullName.trim()} - ${phone.trim()} - ${address.trim()}`;
      
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerInfo,
          note,
          paymentMethod,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.data?.code) {
        const createdCode = data.data.code;
        setOrderCode(createdCode);

        if (paymentMethod === "VNPAY") {
          // Gọi API tạo URL thanh toán VNPay Sandbox
          const payRes = await fetch("/api/payments/vnpay/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderCode: createdCode }),
          });

          const payData = await payRes.json();
          if (payRes.ok && payData.data?.paymentUrl) {
            window.location.href = payData.data.paymentUrl;
            return;
          }
        }

        setIsSuccess(true);
      } else {
        // Fallback demo nếu chưa đăng nhập hoặc giỏ backend trống
        const fakeCode = `L88-20261109-${Math.floor(1000 + Math.random() * 9000)}`;
        setOrderCode(fakeCode);
        if (paymentMethod === "VNPAY") {
          alert(`Chế độ demo: Đang chuyển hướng sang cổng thanh toán VNPay Sandbox cho đơn hàng ${fakeCode}...`);
        }
        setIsSuccess(true);
      }
    } catch {
      const fakeCode = `L88-20261109-${Math.floor(1000 + Math.random() * 9000)}`;
      setOrderCode(fakeCode);
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="bg-white border border-gray-200 rounded-md p-8 shadow-xs">
          <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Đặt hàng thành công!</h1>
          <p className="text-xs text-gray-600 mb-4 leading-relaxed">
            Cảm ơn quý khách đã mua hàng tại hệ thống Laptop88. Mã đơn hàng của quý khách là:
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded p-2.5 font-mono font-bold text-red-600 text-sm mb-5">
            {orderCode}
          </div>
          <p className="text-xs text-gray-500 mb-6">
            Nhân viên chăm sóc khách hàng Laptop88 sẽ gọi điện xác nhận trong vòng 15 phút tới số điện thoại{" "}
            <span className="font-semibold text-gray-800">{phone}</span>.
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
              className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md transition-colors"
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

      <form onSubmit={handleOrder} className="grid grid-cols-12 gap-6">
        {/* Left Form (7 cols) */}
        <div className="col-span-12 lg:col-span-7 space-y-5">
          {/* Section 1: Customer Information */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3">
              1. Thông tin giao hàng
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Họ và tên người nhận <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full h-9 px-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0987654321"
                  className="w-full h-9 px-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Địa chỉ giao hàng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
                  className="w-full h-9 px-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Ghi chú đơn hàng (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Giao vào giờ hành chính, gọi trước khi giao..."
                  className="w-full p-2.5 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Payment Method */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3">
              2. Phương thức thanh toán
            </h2>

            <div className="space-y-2.5 text-xs">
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

              <label
                className={`flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors ${
                  paymentMethod === "VNPAY"
                    ? "border-red-600 bg-red-50/40"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="VNPAY"
                  checked={paymentMethod === "VNPAY"}
                  onChange={() => setPaymentMethod("VNPAY")}
                  className="mt-1 text-red-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-gray-900">
                    <CreditCard className="w-4 h-4 text-gray-700" />
                    <span>Thanh toán online qua cổng VNPay Sandbox</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Hỗ trợ quét mã VNPAY-QR, thẻ ATM nội địa tất cả các ngân hàng hoặc thẻ quốc tế Visa/Master.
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
              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển:</span>
                <span className="font-semibold text-green-600">Miễn phí (Toàn quốc)</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Tổng thanh toán:</span>
                <span className="text-base text-red-600 font-black">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center transition-colors cursor-pointer"
            >
              {isSubmitting ? "Đang xử lý đơn hàng..." : "Xác nhận đặt hàng"}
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

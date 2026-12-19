"use client";

import { Suspense, useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  Loader2,
  ShoppingBag,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import apiClient from "@/lib/api-client";
import { OrderDTO } from "@/types";
import SepayRedirectScreen from "@/components/payment/SepayRedirectScreen";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "";
  const rawStatus = (searchParams.get("status") || "").toLowerCase();
  const reasonParam = searchParams.get("reason") || searchParams.get("message") || "";
  const autoRepay = searchParams.get("repay") === "1";

  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showRedirectScreen, setShowRedirectScreen] = useState(autoRepay);
  const reportedStatusRef = useRef(false);

  const isTimedOut = elapsedSeconds >= 30;

  const fetchOrder = useCallback(async () => {
    if (!code) return null;
    try {
      const res: any = await apiClient.get(`/orders/${code}`);
      const next: OrderDTO | null = res?.data ?? null;
      setOrder(next);
      return next;
    } catch {
      return null;
    }
  }, [code]);

  // Tải thông tin đơn hàng ban đầu
  useEffect(() => {
    if (!code || showRedirectScreen) return;
    fetchOrder();
  }, [code, showRedirectScreen, fetchOrder]);

  const isConfirmed =
    order?.status === "Đã thanh toán" ||
    order?.status === "Đã xác nhận" ||
    order?.status === "Hoàn tất" ||
    order?.status === "Đang giao";

  const isExpired =
    !isConfirmed &&
    (rawStatus === "expired" ||
      order?.latestPaymentStatus === "Hết hạn" ||
      order?.paymentStatus === "Hết hạn");

  // Polling 2s/lần (tối đa 30s) khi status=success và đơn chưa chuyển sang CONFIRMED
  useEffect(() => {
    if (
      rawStatus !== "success" ||
      !code ||
      showRedirectScreen ||
      isConfirmed ||
      isExpired ||
      isTimedOut
    ) {
      return;
    }
    const pollTimer = setInterval(() => {
      fetchOrder();
    }, 2000);
    return () => clearInterval(pollTimer);
  }, [rawStatus, code, showRedirectScreen, isConfirmed, isExpired, isTimedOut, fetchOrder]);

  const isCancelledAtGateway = !isConfirmed && !isExpired && rawStatus === "cancel";
  const isFailed =
    !isConfirmed &&
    !isExpired &&
    !isCancelledAtGateway &&
    (rawStatus === "error" || rawStatus === "failed");

  // Đồng bộ badge giỏ hàng trên Header
  useEffect(() => {
    window.dispatchEvent(new Event("cart-updated"));
  }, []);

  // Báo Backend cập nhật giao dịch PENDING sang CANCELLED (Nhánh 2) hoặc FAILED (Nhánh 3)
  useEffect(() => {
    if (!code || showRedirectScreen || reportedStatusRef.current) return;

    if (rawStatus === "cancel") {
      reportedStatusRef.current = true;
      apiClient
        .post("/payments/sepay/status", { orderCode: code, status: "Đã hủy" })
        .then(() => fetchOrder())
        .catch(() => { });
    } else if (rawStatus === "error" || rawStatus === "failed") {
      reportedStatusRef.current = true;
      apiClient
        .post("/payments/sepay/status", { orderCode: code, status: "Thất bại" })
        .then(() => fetchOrder())
        .catch(() => { });
    }
  }, [code, rawStatus, showRedirectScreen, fetchOrder]);

  // Đếm thời gian polling 30s khi status=success và đơn vẫn PENDING
  useEffect(() => {
    if (
      rawStatus !== "success" ||
      !code ||
      isConfirmed ||
      isExpired ||
      isTimedOut ||
      showRedirectScreen
    ) {
      return;
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [rawStatus, code, isConfirmed, isExpired, isTimedOut, showRedirectScreen]);

  // Màn hình 2: Đang chuyển sang cổng thanh toán khi bấm "Thanh toán lại"
  if (showRedirectScreen && code) {
    return (
      <SepayRedirectScreen
        orderCode={code}
        initialAmount={order?.totalAmount}
      />
    );
  }

  if (!code) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center">
        <div className="bg-white border border-gray-200 rounded-md p-8">
          <div className="w-14 h-14 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-2">Không tìm thấy đơn hàng</h1>
          <p className="text-xs text-gray-600 mb-6">
            Đường dẫn không hợp lệ hoặc thiếu mã đơn hàng cần kiểm tra.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/don-hang"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md transition-colors"
            >
              Quản lý đơn hàng
            </Link>
            <Link
              href="/"
              className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md transition-colors"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Trạng thái 1: Thành công (status=success & đã xác nhận)
  if (rawStatus === "success" && isConfirmed) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 text-center">
          <div className="w-14 h-14 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-1.5">
            Xác nhận đặt hàng và thanh toán thành công
          </h1>
          <p className="text-xs text-gray-600 mb-6">
            Cảm ơn bạn đã mua hàng. Đơn hàng sẽ sớm được xử lý
          </p>

          {/* Bảng 4 dòng */}
          <div className="bg-gray-50 border border-gray-200 rounded-md divide-y divide-gray-200 text-xs text-left mb-6">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="text-gray-500">Mã đơn hàng</span>
              <span className="font-mono font-bold text-gray-900">{code}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="text-gray-500">Trạng thái thanh toán</span>
              <span className="font-semibold text-green-700">Đã thanh toán</span>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="text-gray-500">Cổng thanh toán</span>
              <span className="font-semibold text-gray-900">SePay</span>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="text-gray-500">Số tiền</span>
              <span className="font-bold text-red-600">
                {order?.totalAmount != null ? formatPrice(order.totalAmount) : "—"}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/don-hang"
              className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Quay lại đơn hàng</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Tiếp tục mua sắm</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Đang chờ IPN xác nhận (status=success nhưng đơn vẫn PENDING)
  if (rawStatus === "success" && !isExpired) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 text-center">
          {isTimedOut ? (
            <>
              <div className="w-14 h-14 bg-amber-50 text-amber-600 border border-amber-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8" />
              </div>
              <h1 className="text-lg font-bold text-gray-900 mb-1.5">
                Đang chờ hệ thống xác nhận thêm
              </h1>
              <p className="text-xs text-gray-600 mb-6 leading-relaxed">
                Giao dịch của đơn hàng <span className="font-mono font-bold">#{code}</span> đang
                được SePay và ngân hàng xử lý. Quý khách vui lòng không thanh toán lại nếu tài
                khoản ngân hàng đã bị trừ tiền.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setElapsedSeconds(0);
                    fetchOrder();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Kiểm tra lại trạng thái</span>
                </button>
                <Link
                  href="/don-hang"
                  className="w-full sm:w-auto px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md"
                >
                  Quản lý đơn hàng
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="w-14 h-14 bg-blue-50 text-blue-600 border border-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <h1 className="text-lg font-bold text-gray-900 mb-1.5">
                Đang xác nhận kết quả thanh toán...
              </h1>
              <p className="text-xs text-gray-600 mb-3">
                Hệ thống đang đồng bộ kết quả từ cổng SePay cho đơn hàng{" "}
                <span className="font-mono font-bold text-gray-900">#{code}</span>.
              </p>
              <div className="inline-block bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[11px] font-semibold px-3 py-1 rounded">
                Đang kiểm tra trạng thái... ({30 - elapsedSeconds}s)
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Trạng thái 2 (Hủy tại cổng), 3 (Thất bại), 4 (Hết hạn)
  let iconNode = <XCircle className="w-8 h-8" />;
  let title = "Thanh toán không thành công";
  let subtitle =
    reasonParam ||
    "Giao dịch không thể hoàn tất tại cổng thanh toán. Vui lòng kiểm tra thông tin hoặc thử lại.";

  if (isExpired) {
    iconNode = <Clock className="w-8 h-8" />;
    title = "Phiên giao dịch đã hết hạn";
    subtitle = "Phiên thanh toán đã quá 15 phút và tự động hết hạn.";
  } else if (isCancelledAtGateway) {
    iconNode = <MinusCircle className="w-8 h-8" />;
    title = "Giao dịch đã bị huỷ";
    subtitle = "Bạn đã huỷ thanh toán tại cổng thanh toán";
  } else if (isFailed) {
    iconNode = <XCircle className="w-8 h-8" />;
    title = "Thanh toán không thành công";
    subtitle =
      reasonParam ||
      "Giao dịch bị từ chối hoặc xảy ra lỗi trong quá trình thanh toán tại cổng SePay.";
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 text-center">
        <div className="w-14 h-14 bg-red-50 text-red-600 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
          {iconNode}
        </div>
        <h1 className="text-lg font-bold text-gray-900 mb-1.5">{title}</h1>
        <p className="text-xs text-gray-600 mb-5">{subtitle}</p>

        {/* Hộp xám thông báo giữ trạng thái Chờ thanh toán */}
        <div className="bg-gray-50 border border-gray-200 rounded-md p-3.5 text-xs text-gray-700 mb-6">
          Đơn hàng <span className="font-mono font-bold text-gray-900">#{code}</span> vẫn được giữ
          ở trạng thái &ldquo;Chờ thanh toán&rdquo;. Bạn có thể thử lại.
        </div>

        {/* 3 nút hành động */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowRedirectScreen(true)}
            className="w-full sm:w-auto px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thanh toán lại</span>
          </button>

          <Link
            href="/don-hang"
            className="w-full sm:w-auto px-4 py-2.5 bg-gray-900 hover:bg-black text-white font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Quản lý đơn hàng</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Tiếp tục mua sắm</span>
          </Link>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
          <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
          <span>Giao dịch bảo mật qua cổng thanh toán SePay</span>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto my-16 p-8 bg-white border border-gray-200 rounded-md text-center text-xs text-gray-500">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin mx-auto mb-3" />
          Đang tải kết quả thanh toán...
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}

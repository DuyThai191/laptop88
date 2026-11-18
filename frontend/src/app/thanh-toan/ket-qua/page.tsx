"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  XCircle,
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

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "";
  const rawStatus = (searchParams.get("status") || "").toLowerCase();

  // Đếm thời gian trôi qua (giây) cho polling tối đa 30s
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Trạng thái cho tính năng "Thanh toán lại"
  const [repayLoading, setRepayLoading] = useState(false);
  const [repayError, setRepayError] = useState<string | null>(null);

  // Quá 30 giây polling
  const isTimedOut = elapsedSeconds >= 30;

  // Polling GET /api/orders/{code} mỗi 2 giây với TanStack Query khi status=success
  const {
    data: order,
    isLoading: isOrderLoading,
    refetch,
  } = useQuery<OrderDTO | null>({
    queryKey: ["order-detail", code],
    queryFn: async () => {
      if (!code) return null;
      const res: any = await apiClient.get(`/orders/${code}`);
      return res?.data ?? null;
    },
    enabled: !!code,
    refetchInterval: (query) => {
      // Chỉ polling khi khách quay về từ SePay với status=success
      if (rawStatus !== "success") return false;
      // Dừng polling khi đã vượt quá 30 giây
      if (isTimedOut) return false;
      const currentStatus = query.state.data?.status;
      // Dừng polling khi đơn hàng đã chuyển sang CONFIRMED hoặc các trạng thái sau đó
      if (currentStatus && currentStatus !== "PENDING") {
        return false;
      }
      return 2000; // Polling mỗi 2 giây
    },
    refetchIntervalInBackground: true,
  });

  const isConfirmed =
    order?.status === "CONFIRMED" ||
    order?.status === "COMPLETED" ||
    order?.status === "SHIPPING";

  // Đồng bộ lại số lượng giỏ hàng trên Header khi quay về trang kết quả thanh toán
  useEffect(() => {
    window.dispatchEvent(new Event("cart-updated"));
  }, []);

  // Bộ đếm thời gian polling 30 giây khi status=success và đơn vẫn đang PENDING
  useEffect(() => {
    if (rawStatus !== "success" || !code || isConfirmed || isTimedOut) {
      return;
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [rawStatus, code, isConfirmed, isTimedOut]);

  // Xử lý khi khách bấm "Thanh toán lại"
  const handleRepay = async () => {
    if (!code) return;
    setRepayLoading(true);
    setRepayError(null);

    try {
      // Gọi lại /create để backend sinh invoice_number mới và PaymentTransaction mới
      const sepayRes: any = await apiClient.post("/payments/sepay/create", {
        orderCode: code,
      });

      const checkoutUrl = sepayRes?.data?.checkoutUrl;
      const fields = sepayRes?.data?.fields;

      if (sepayRes?.success && checkoutUrl && fields) {
        // Tạo <form method="POST" action={checkoutUrl}> ẩn, lấy nguyên văn chuỗi từ fields rồi tự submit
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
      setRepayError(err?.message || "Đã có lỗi xảy ra khi tạo liên kết thanh toán lại.");
      setRepayLoading(false);
    }
  };

  // Reset polling nếu khách muốn kiểm tra lại sau khi bị timeout 30s
  const handleRetryPolling = () => {
    setElapsedSeconds(0);
    refetch();
  };

  // Trường hợp không có mã đơn hàng
  if (!code) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="bg-white border border-gray-200 rounded-md p-8 shadow-xs">
          <div className="w-16 h-16 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Không tìm thấy đơn hàng</h1>
          <p className="text-xs text-gray-600 mb-6">
            Đường dẫn không hợp lệ hoặc thiếu mã đơn hàng cần kiểm tra.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/don-hang"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md transition-colors"
            >
              Xem danh sách đơn hàng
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
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 shadow-xs text-center">
        {/* ============================================================== */}
        {/* CASE 1: status=success -> Đang polling hoặc đã CONFIRMED       */}
        {/* ============================================================== */}
        {rawStatus === "success" && (
          <>
            {isConfirmed ? (
              // 1A. Đã nhận IPN và đơn chuyển CONFIRMED -> Hiển thị thành công
              <>
                <div className="w-16 h-16 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 mb-2">Thanh toán thành công!</h1>
                <p className="text-xs text-gray-600 mb-6 leading-relaxed">
                  Đơn hàng của quý khách đã được xác nhận thanh toán thành công qua cổng SePay.
                  Chúng tôi sẽ nhanh chóng chuẩn bị và gửi hàng cho bạn.
                </p>
              </>
            ) : isTimedOut ? (
              // 1B. Quá 30s vẫn PENDING -> Báo khách hàng chờ hệ thống xác nhận thêm
              <>
                <div className="w-16 h-16 bg-amber-50 text-amber-600 border border-amber-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-9 h-9" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 mb-2">
                  Đang chờ hệ thống xác nhận thêm
                </h1>
                <p className="text-xs text-gray-600 mb-6 leading-relaxed">
                  Giao dịch thanh toán của quý khách đang được SePay và ngân hàng xử lý.
                  Sau 30 giây, đơn hàng vẫn ở trạng thái chờ xác nhận. Quý khách vui lòng không thanh toán
                  lại nếu tài khoản ngân hàng đã bị trừ tiền.
                </p>
              </>
            ) : (
              // 1C. Đang polling (0 - 30s)
              <>
                <div className="w-16 h-16 bg-blue-50 text-blue-600 border border-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Loader2 className="w-9 h-9 animate-spin" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 mb-2">
                  Đang xác nhận kết quả thanh toán...
                </h1>
                <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                  Hệ thống đang đồng bộ kết quả thanh toán từ SePay qua Webhook IPN. Vui lòng giữ màn hình
                  trong giây lát.
                </p>
                <div className="inline-block bg-blue-50 text-blue-700 font-mono text-[11px] font-semibold px-3 py-1 rounded-full mb-6">
                  Đang kiểm tra trạng thái... ({30 - elapsedSeconds}s)
                </div>
              </>
            )}
          </>
        )}

        {/* ============================================================== */}
        {/* CASE 2: status=error hoặc status=cancel                        */}
        {/* ============================================================== */}
        {(rawStatus === "error" || rawStatus === "cancel") && (
          <>
            <div className="w-16 h-16 bg-red-50 text-red-600 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-9 h-9" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">
              {rawStatus === "cancel" ? "Thanh toán đã bị hủy" : "Thanh toán không thành công"}
            </h1>
            <p className="text-xs text-gray-600 mb-6 leading-relaxed">
              {rawStatus === "cancel"
                ? "Quý khách đã hủy giao dịch trên cổng SePay. Đơn hàng của bạn vẫn được lưu giữ ở trạng thái chờ thanh toán."
                : "Đã có lỗi xảy ra trong quá trình thanh toán qua cổng SePay hoặc giao dịch bị từ chối. Đơn hàng vẫn được lưu giữ ở trạng thái chờ thanh toán."}
            </p>
          </>
        )}

        {/* Thông báo lỗi khi bấm Thanh toán lại thất bại */}
        {repayError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md text-left flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{repayError}</span>
          </div>
        )}

        {/* Bảng chi tiết thông tin đơn hàng */}
        <div className="bg-gray-50 border border-gray-200 rounded-md p-4 text-xs space-y-2.5 mb-6 text-left">
          <div className="flex justify-between py-1 border-b border-gray-200">
            <span className="text-gray-500">Mã đơn hàng:</span>
            <span className="font-mono font-bold text-red-600">{code}</span>
          </div>

          {order?.totalAmount != null && (
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span className="text-gray-500">Số tiền:</span>
              <span className="font-bold text-gray-900">{formatPrice(order.totalAmount)}</span>
            </div>
          )}

          <div className="flex justify-between py-1 border-b border-gray-200">
            <span className="text-gray-500">Trạng thái đơn hàng:</span>
            <span
              className={`font-semibold ${
                isConfirmed
                  ? "text-green-600"
                  : order?.status === "CANCELLED"
                  ? "text-red-600"
                  : "text-amber-600"
              }`}
            >
              {isConfirmed
                ? "Đã xác nhận (CONFIRMED)"
                : order?.status === "CANCELLED"
                ? "Đã hủy (CANCELLED)"
                : "Chờ xác nhận (PENDING)"}
            </span>
          </div>

          <div className="flex justify-between py-1">
            <span className="text-gray-500">Cổng thanh toán:</span>
            <span className="font-semibold text-gray-800">SePay Sandbox</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {/* Nút "Thanh toán lại" khi error hoặc cancel */}
          {(rawStatus === "error" || rawStatus === "cancel") && (
            <button
              type="button"
              onClick={handleRepay}
              disabled={repayLoading}
              className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {repayLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang kết nối lại SePay...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Thanh toán lại</span>
                </>
              )}
            </button>
          )}

          {/* Nút "Kiểm tra lại" khi timeout 30s mà chưa xác nhận */}
          {rawStatus === "success" && !isConfirmed && isTimedOut && (
            <button
              type="button"
              onClick={handleRetryPolling}
              className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Kiểm tra lại trạng thái</span>
            </button>
          )}

          <Link
            href="/don-hang"
            className="w-full sm:w-auto px-5 py-2.5 bg-gray-900 hover:bg-black text-white font-semibold text-xs rounded-md flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Quản lý đơn hàng</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Tiếp tục mua sắm</span>
          </Link>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
          <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
          <span>Giao dịch bảo mật qua cổng thanh toán SePay</span>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}

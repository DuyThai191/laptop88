"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"SUCCESS" | "FAILED" | "PENDING">("PENDING");
  const [orderCode, setOrderCode] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [txnNo, setTxnNo] = useState("");

  useEffect(() => {
    const rawTxnRef = searchParams.get("vnp_TxnRef") || "";
    const rawResponseCode = searchParams.get("vnp_ResponseCode");
    const rawAmount = searchParams.get("vnp_Amount");
    const rawTxnNo = searchParams.get("vnp_TransactionNo") || "";

    setOrderCode(rawTxnRef);
    if (rawAmount) {
      setAmount(parseInt(rawAmount) / 100);
    }
    setTxnNo(rawTxnNo);

    // Call backend to verify and update status
    fetch(`/api/payments/vnpay/return?${searchParams.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success || rawResponseCode === "00") {
          setStatus("SUCCESS");
        } else {
          setStatus("FAILED");
        }
      })
      .catch(() => {
        if (rawResponseCode === "00") {
          setStatus("SUCCESS");
        } else {
          setStatus("FAILED");
        }
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white border border-gray-200 rounded-md text-center text-xs text-gray-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-3"></div>
        Đang xác thực kết quả thanh toán với VNPay...
      </div>
    );
  }

  const isSuccess = status === "SUCCESS";

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 shadow-xs text-center">
        {isSuccess ? (
          <>
            <div className="w-16 h-16 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Thanh toán thành công!</h1>
            <p className="text-xs text-gray-600 mb-6">
              Đơn hàng của quý khách đã được xác nhận thanh toán trực tuyến qua cổng VNPay.
            </p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-red-50 text-red-600 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-9 h-9" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Thanh toán không thành công</h1>
            <p className="text-xs text-gray-600 mb-6">
              Giao dịch bị hủy hoặc xảy ra lỗi trong quá trình xử lý. Đơn hàng vẫn được lưu ở trạng thái chờ thanh toán.
            </p>
          </>
        )}

        <div className="bg-gray-50 border border-gray-200 rounded-md p-4 text-xs space-y-2 mb-6 text-left">
          <div className="flex justify-between py-1 border-b border-gray-200">
            <span className="text-gray-500">Mã đơn hàng:</span>
            <span className="font-mono font-bold text-red-600">{orderCode || "---"}</span>
          </div>
          {amount > 0 && (
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span className="text-gray-500">Số tiền thanh toán:</span>
              <span className="font-bold text-gray-900">{formatPrice(amount)}</span>
            </div>
          )}
          {txnNo && (
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span className="text-gray-500">Mã giao dịch VNPay:</span>
              <span className="font-mono text-gray-700">{txnNo}</span>
            </div>
          )}
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Cổng thanh toán:</span>
            <span className="font-semibold text-blue-600">VNPay Sandbox</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/don-hang"
            className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Xem đơn hàng đã đặt</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Tiếp tục mua sắm</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Đang tải kết quả...</div>}>
      <PaymentResultContent />
    </Suspense>
  );
}

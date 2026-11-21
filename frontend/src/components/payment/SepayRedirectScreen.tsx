"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Loader2, AlertCircle, RefreshCw, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import apiClient from "@/lib/api-client";

interface SepayRedirectScreenProps {
  orderCode: string;
  initialAmount?: number;
}

interface SessionInfo {
  invoiceNumber: string;
  amount: number;
  paymentMethod: string;
  checkoutUrl: string;
  fields: Record<string, string>;
}

export default function SepayRedirectScreen({
  orderCode,
  initialAmount,
}: SepayRedirectScreenProps) {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submittedRef = useRef(false);
  const initiatedOrderRef = useRef<string | null>(null);

  const submitFormToSepay = useCallback((checkoutUrl: string, fields: Record<string, string>) => {
    if (submittedRef.current) return;
    submittedRef.current = true;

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
  }, []);

  const initiatePayment = useCallback(async () => {
    if (!orderCode) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    submittedRef.current = false;
    setLoading(true);
    setErrorMsg(null);

    try {
      const sepayRes: any = await apiClient.post("/payments/sepay/create", {
        orderCode,
      });

      const data = sepayRes?.data;
      const checkoutUrl = data?.checkoutUrl;
      const fields = data?.fields;

      if (sepayRes?.success && checkoutUrl && fields) {
        const invoiceNumber =
          data?.invoiceNumber || fields?.order_invoice_number || orderCode;
        const amount = Number(data?.amount ?? fields?.order_amount ?? initialAmount ?? 0);

        setSession({
          invoiceNumber,
          amount,
          paymentMethod: data?.paymentMethod || "SePay",
          checkoutUrl,
          fields,
        });
        setLoading(false);

        // Tự động chuyển hướng sang cổng SePay Sandbox sau 2 giây
        timerRef.current = setTimeout(() => {
          submitFormToSepay(checkoutUrl, fields);
        }, 2000);
      } else {
        throw new Error("Hệ thống đang gián đoạn, vui lòng thử lại sau");
      }
    } catch {
      setSession(null);
      setLoading(false);
      setErrorMsg("Hệ thống đang gián đoạn, vui lòng thử lại sau");
    }
  }, [orderCode, initialAmount, submitFormToSepay]);

  useEffect(() => {
    if (!orderCode || initiatedOrderRef.current === orderCode) {
      return;
    }
    initiatedOrderRef.current = orderCode;
    initiatePayment();
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [orderCode, initiatePayment]);

  if (errorMsg) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 text-center">
          <div className="w-14 h-14 bg-red-50 text-red-600 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-2">
            Không thể kết nối cổng thanh toán
          </h1>
          <p className="text-xs text-red-600 mb-5">{errorMsg}</p>

          <div className="bg-gray-50 border border-gray-200 rounded-md p-3 text-xs text-gray-600 mb-6">
            Đơn hàng <span className="font-mono font-bold text-gray-900">#{orderCode}</span> vẫn
            được giữ ở trạng thái &ldquo;Chờ thanh toán&rdquo;. Bạn có thể thử lại.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={initiatePayment}
              className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Thanh toán lại</span>
            </button>
            <Link
              href="/don-hang"
              className="w-full sm:w-auto px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Quản lý đơn hàng</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayAmount = session?.amount ?? initialAmount ?? 0;

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-md p-6 sm:p-8 text-center">
        <div className="w-14 h-14 bg-blue-50 text-blue-600 border border-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>

        <h1 className="text-lg font-bold text-gray-900 mb-1.5">
          Đang chuyển sang cổng thanh toán
        </h1>
        <p className="text-xs text-gray-500 mb-6">
          Vui lòng không đóng trình duyệt trong lúc chuyển hướng.
        </p>

        {/* Bảng 3 dòng */}
        <div className="bg-gray-50 border border-gray-200 rounded-md divide-y divide-gray-200 text-xs text-left mb-4">
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-gray-500">Mã giao dịch</span>
            <span className="font-mono font-semibold text-gray-900">
              {loading ? "Đang khởi tạo..." : session?.invoiceNumber || orderCode}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-gray-500">Số tiền</span>
            <span className="font-bold text-red-600">{formatPrice(displayAmount)}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-gray-500">Phương thức</span>
            <span className="font-semibold text-gray-900">
              {session?.paymentMethod || "SePay"}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-gray-500">Phiên thanh toán hết hạn sau 15 phút.</p>
      </div>
    </div>
  );
}

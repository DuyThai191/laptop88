"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Trash2,
  ArrowRight,
  ShoppingCart,
  ChevronLeft,
  Plus,
  Minus,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCart } from "@/features/cart/hooks/useCart";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const {
    items,
    totalQuantity,
    totalAmount,
    isLoading,
    isError,
    error,
    updateQuantity,
    removeItem,
  } = useCart();

  const [operatingId, setOperatingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleQuantityChange = async (
    productId: number,
    currentQty: number,
    delta: number,
    colorId?: number | null
  ) => {
    setErrorMessage(null);
    const newQty = currentQty + delta;

    if (newQty <= 0) {
      handleRemoveItem(productId);
      return;
    }

    try {
      setOperatingId(productId);
      await updateQuantity(productId, {
        quantity: newQty,
        colorId: colorId ?? null,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể cập nhật số lượng";
      setErrorMessage(msg);
    } finally {
      setOperatingId(null);
    }
  };

  const handleRemoveItem = async (productId: number) => {
    setErrorMessage(null);
    try {
      setOperatingId(productId);
      await removeItem(productId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể xóa sản phẩm khỏi giỏ hàng";
      setErrorMessage(msg);
    } finally {
      setOperatingId(null);
    }
  };

  // Trạng thái đang tải dữ liệu
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-600 animate-spin mb-3" />
        <p className="text-sm text-gray-500 font-medium">Đang tải giỏ hàng của bạn...</p>
      </div>
    );
  }

  // Trạng thái lỗi (ví dụ chưa đăng nhập hoặc lỗi kết nối)
  if (isError) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Không thể tải giỏ hàng</h2>
        <p className="text-xs text-gray-600 mb-6">
          {error?.message?.includes("401") || error?.message?.toLowerCase().includes("đăng nhập")
            ? "Vui lòng đăng nhập tài khoản để xem và quản lý giỏ hàng của bạn."
            : error?.message || "Đã xảy ra lỗi khi kết nối tới máy chủ."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/dang-nhap"
            className="h-10 px-5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-md flex items-center justify-center transition-colors"
          >
            Đăng nhập ngay
          </Link>
          <Link
            href="/"
            className="h-10 px-5 border border-gray-300 hover:border-gray-400 text-gray-700 text-xs font-semibold rounded-md flex items-center justify-center transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Tiêu đề & Breadcrumb */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-red-600" />
          <span>Giỏ hàng của bạn</span>
          <span className="text-xs font-normal text-gray-500">
            ({totalQuantity} sản phẩm)
          </span>
        </h1>
        <Link
          href="/laptop"
          className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Tiếp tục mua sắm</span>
        </Link>
      </div>

      {/* Thông báo lỗi thao tác (nếu có) */}
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center justify-between text-xs text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-gray-400 hover:text-gray-600 text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {items.length > 0 ? (
        <div className="grid grid-cols-12 gap-6 items-start">
          {/* Danh sách sản phẩm (8 cols) */}
          <div className="col-span-12 lg:col-span-8 bg-white border border-gray-200 rounded-md p-4 divide-y divide-gray-100 shadow-xs">
            {items.map((item) => {
              const isItemBusy = operatingId === item.productId;

              return (
                <div
                  key={item.productId}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  {/* Ảnh & Thông tin sản phẩm */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div className="w-20 h-20 bg-gray-50 border border-gray-100 rounded-md p-1.5 shrink-0 flex items-center justify-center">
                      <Image
                        src={item.imageUrl || "/images/products/dell-15.svg"}
                        alt={item.productName}
                        width={70}
                        height={70}
                        className="object-contain max-h-full"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/laptop/${item.productSlug}`}
                        className="text-xs sm:text-sm font-semibold text-gray-900 hover:text-red-600 line-clamp-2 transition-colors"
                      >
                        {item.productName}
                      </Link>

                      {item.colorName && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-[11px] text-gray-500">Màu sắc:</span>
                          <span className="text-[11px] font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                            {item.colorName}
                          </span>
                        </div>
                      )}

                      <div className="text-xs sm:text-sm font-bold text-red-600 mt-1">
                        {formatPrice(item.unitPrice)}
                      </div>
                    </div>
                  </div>

                  {/* Cụm điều chỉnh số lượng & Thành tiền */}
                  <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto border-t sm:border-t-0 pt-2 sm:pt-0">
                    <div className="flex items-center border border-gray-300 rounded-md bg-white">
                      <button
                        onClick={() =>
                          handleQuantityChange(
                            item.productId,
                            item.quantity,
                            -1,
                            item.colorId
                          )
                        }
                        disabled={isItemBusy}
                        className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
                        title="Giảm số lượng"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span className="w-9 text-center text-xs font-bold text-gray-800">
                        {isItemBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto text-gray-400" />
                        ) : (
                          item.quantity
                        )}
                      </span>

                      <button
                        onClick={() =>
                          handleQuantityChange(
                            item.productId,
                            item.quantity,
                            1,
                            item.colorId
                          )
                        }
                        disabled={isItemBusy}
                        className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
                        title="Tăng số lượng"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[90px]">
                      <div className="text-xs text-gray-400">Thành tiền</div>
                      <div className="text-sm font-black text-gray-900">
                        {formatPrice(item.totalPrice)}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(item.productId)}
                      disabled={isItemBusy}
                      className="text-gray-400 hover:text-red-600 p-1.5 rounded hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer"
                      title="Xóa sản phẩm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cột tóm tắt & thanh toán (4 cols) */}
          <div className="col-span-12 lg:col-span-4 space-y-4">
            <div className="bg-white border border-gray-200 rounded-md p-4 shadow-xs">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-3 mb-3">
                Tóm tắt đơn hàng
              </h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính ({totalQuantity} sản phẩm):</span>
                  <span className="font-semibold text-gray-900">
                    {formatPrice(totalAmount)}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển:</span>
                  <span className="text-green-600 font-semibold">Miễn phí toàn quốc</span>
                </div>

                <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-gray-900">Tổng thanh toán:</span>
                  <span className="text-lg font-black text-red-600">
                    {formatPrice(totalAmount)}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 text-right">
                  (Đã bao gồm VAT nếu có)
                </p>
              </div>

              <Link
                href="/thanh-toan"
                className="mt-5 w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <span>Tiến hành đặt hàng</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Khối chính sách & cam kết */}
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3.5 space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2 font-medium text-gray-800">
                <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
                <span>Bảo hành chính hãng toàn diện</span>
              </div>
              <div className="flex items-center gap-2 font-medium text-gray-800">
                <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Giao hàng hỏa tốc trong 2 giờ tại HN & HCM</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Trạng thái giỏ hàng trống */
        <div className="bg-white border border-gray-200 rounded-md p-12 text-center max-w-xl mx-auto shadow-xs">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-base font-bold text-gray-900 mb-1">
            Giỏ hàng của bạn đang trống
          </h2>
          <p className="text-xs text-gray-500 mb-6 max-w-sm mx-auto">
            Hãy khám phá hàng trăm mẫu Laptop chính hãng với giá tốt nhất thị trường và thêm vào giỏ ngay!
          </p>
          <Link
            href="/laptop"
            className="inline-flex items-center gap-2 h-10 px-6 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider rounded-md transition-colors shadow-xs"
          >
            <span>Khám phá laptop ngay</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

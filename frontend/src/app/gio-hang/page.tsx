"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, ArrowRight, ShoppingCart, ChevronLeft } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface CartItem {
  id: number;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    fetch("/api/cart", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          setItems([]);
          window.location.replace("/dang-nhap?redirect=/gio-hang");
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (!data) return;
        if (data?.success && Array.isArray(data?.data?.items)) {
          const mapped: CartItem[] = data.data.items.map((i: any) => ({
            id: i.productId,
            name: i.productName,
            slug: i.productSlug || `product-${i.productId}`,
            price: i.unitPrice,
            quantity: i.quantity,
            imageUrl: i.imageUrl || "/images/products/dell-15.svg",
          }));
          setItems(mapped);
        } else {
          setItems([]);
        }
        setAuthChecked(true);
      })
      .catch(() => {
        setItems([]);
        setAuthChecked(true);
      });
  }, []);

  const updateQuantity = async (id: number, delta: number) => {
    const current = items.find((i) => i.id === id);
    if (!current) return;
    const newQty = current.quantity + delta;

    if (newQty <= 0) {
      removeItem(id);
      return;
    }

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
    );

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      await fetch(`/api/cart/items/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ quantity: newQty }),
      });
      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      // ignore
    }
  };

  const removeItem = async (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      await fetch(`/api/cart/items/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      // ignore
    }
  };

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!authChecked) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-gray-500">
        Đang kiểm tra phiên đăng nhập và tải giỏ hàng...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
        <ShoppingCart className="w-5 h-5 text-red-600" />
        <span>Giỏ hàng của bạn</span>
        <span className="text-xs font-normal text-gray-500">
          ({items.reduce((acc, i) => acc + i.quantity, 0)} sản phẩm)
        </span>
      </h1>

      {items.length > 0 ? (
        <div className="grid grid-cols-12 gap-6">
          {/* Item List (8 cols) */}
          <div className="col-span-12 lg:col-span-8 bg-white border border-gray-200 rounded-md p-4 divide-y divide-gray-100">
            {items.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                <div className="w-20 aspect-[4/3] bg-gray-50 border border-gray-100 rounded flex items-center justify-center shrink-0 overflow-hidden p-1">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-gray-400">Ảnh SP</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-bold text-gray-900 truncate">
                    <Link href={`/laptop/${item.slug}`} className="hover:text-red-600">
                      {item.name}
                    </Link>
                  </h3>
                  <div className="text-xs font-black text-red-600 mt-1">
                    {formatPrice(item.price)}
                  </div>
                </div>

                <div className="flex items-center border border-gray-300 rounded-md overflow-hidden shrink-0">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-7 h-7 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-xs font-semibold text-gray-900">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-7 h-7 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  className="text-gray-400 hover:text-red-600 p-1 shrink-0 cursor-pointer"
                  title="Xóa sản phẩm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <div className="pt-4 flex items-center justify-between text-xs">
              <Link
                href="/laptop"
                className="inline-flex items-center gap-1 text-gray-600 hover:text-red-600 font-medium"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Tiếp tục tìm kiếm máy khác</span>
              </Link>
            </div>
          </div>

          {/* Cart Summary (4 cols) */}
          <div className="col-span-12 lg:col-span-4">
            <div className="bg-white border border-gray-200 rounded-md p-4 sticky top-20">
              <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3">
                Tổng giá trị đơn hàng
              </h2>

              <div className="space-y-2 text-xs border-b border-gray-100 pb-3 mb-3">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính:</span>
                  <span className="font-semibold text-gray-900">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Giảm giá khuyến mãi:</span>
                  <span className="font-semibold text-green-600">-0 ₫</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển:</span>
                  <span className="font-semibold text-green-600">Miễn phí</span>
                </div>
              </div>

              <div className="flex justify-between text-sm font-bold text-gray-900 mb-5">
                <span>Tổng tiền:</span>
                <span className="text-base text-red-600 font-black">{formatPrice(totalAmount)}</span>
              </div>

              <Link
                href="/thanh-toan"
                className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Tiến hành đặt hàng</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="text-[11px] text-gray-400 text-center mt-3">
                Đã bao gồm VAT và gói bảo hành tiêu chuẩn Laptop88
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-md p-12 text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-sm font-bold text-gray-900 mb-1">
            Giỏ hàng của bạn đang trống
          </h2>
          <p className="text-xs text-gray-500 mb-5">
            Hãy khám phá các mẫu laptop mới và phụ kiện hot nhất tại Laptop88 nhé!
          </p>
          <Link
            href="/laptop"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md"
          >
            <span>Mua sắm ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Plus, Search, ChevronDown, ChevronUp, Trash2, ArrowRight } from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";

export default function CompareBar() {
  const [mounted, setMounted] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const { compareItems, isOpenBar, setIsOpenBar, removeFromCompare, clearCompare, addToCompare } = useCompare();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    fetch("/api/products?size=48")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data?.items && Array.isArray(json.data.items)) {
          setAllProducts(json.data.items);
        }
      })
      .catch(() => {});
  }, []);

  if (!mounted || compareItems.length === 0) return null;

  const handleSelectSuggestedProduct = (p: Product) => {
    const res = addToCompare(p);
    if (res.success) {
      setIsSearchOpen(false);
      setSearchKeyword("");
    } else {
      alert(res.message);
    }
  };

  const filteredSuggestions = allProducts.filter((prod) => {
    // Không hiện sản phẩm đã có trong khung so sánh
    if (compareItems.some((item) => item.id === prod.id)) return false;
    if (!searchKeyword.trim()) return true;
    const q = searchKeyword.toLowerCase();
    return (
      prod.name.toLowerCase().includes(q) ||
      prod.brand.toLowerCase().includes(q) ||
      (prod.specs?.cpu && prod.specs.cpu.toLowerCase().includes(q))
    );
  }).slice(0, 5);

  const handleGoToCompare = () => {
    if (compareItems.length < 2) {
      alert("Vui lòng chọn ít nhất 2 sản phẩm để so sánh!");
      return;
    }
    const ids = compareItems.map((p) => p.id).join(",");
    router.push(`/so-sanh?ids=${ids}`);
  };

  return (
    <>
      {/* Sticky Bottom Compare Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-red-600 shadow-2xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 py-2.5">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 uppercase tracking-wide">
                Khung so sánh ({compareItems.length}/3 sản phẩm)
              </span>
              {compareItems.length < 2 && (
                <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Chọn thêm ít nhất 1 sản phẩm nữa để so sánh
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearCompare}
                className="text-[11px] text-gray-500 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tất cả</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpenBar(!isOpenBar)}
                className="text-[11px] text-gray-500 hover:text-gray-900 inline-flex items-center gap-0.5 cursor-pointer"
                title={isOpenBar ? "Thu nhỏ" : "Mở rộng"}
              >
                {isOpenBar ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                <span>{isOpenBar ? "Thu nhỏ" : "Mở rộng"}</span>
              </button>
            </div>
          </div>

          {/* Body Slots */}
          {isOpenBar && (
            <div className="pt-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              {/* Product Slots Grid */}
              <div className="flex items-center gap-2.5 flex-1 overflow-x-auto py-1">
                {/* Selected items */}
                {compareItems.map((p) => (
                  <div
                    key={p.id}
                    className="w-48 sm:w-52 h-20 bg-gray-50 border border-gray-200 rounded-md p-1.5 flex items-center gap-2 relative group shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => removeFromCompare(p.id)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs shadow-xs"
                      title="Xóa khỏi so sánh"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="w-14 h-14 bg-white border border-gray-200 rounded flex items-center justify-center shrink-0 p-1">
                      {p.images && p.images[0] ? (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[9px] text-gray-400">Ảnh</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="font-semibold text-gray-900 line-clamp-2 leading-tight text-[11px]">
                        {p.name}
                      </div>
                      <div className="font-black text-red-600 text-xs mt-0.5">
                        {formatPrice(p.price)}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Empty slots to reach up to 3 */}
                {Array.from({ length: Math.max(0, 2 - compareItems.length) }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
                    className="w-48 sm:w-52 h-20 border-2 border-dashed border-gray-300 hover:border-red-500 rounded-md flex flex-col items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50/20 transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-5 h-5 mb-0.5" />
                    <span className="text-xs font-semibold">+ Thêm sản phẩm</span>
                  </button>
                ))}

                {/* Slot 3 button if 2 items chosen */}
                {compareItems.length === 2 && (
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
                    className="w-40 h-20 border-2 border-dashed border-gray-300 hover:border-red-500 rounded-md flex flex-col items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50/20 transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4 mb-0.5" />
                    <span className="text-[11px] font-medium">+ Thêm máy thứ 3</span>
                  </button>
                )}
              </div>

              {/* Action Button */}
              <div className="shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGoToCompare}
                  disabled={compareItems.length < 2}
                  className={`px-5 py-2.5 rounded-md font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                    compareItems.length >= 2
                      ? "bg-red-600 hover:bg-red-700 text-white"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <span>So sánh ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Tìm kiếm sản phẩm để so sánh (Hình 3.1.2) */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-md border border-gray-200 w-full max-w-lg overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Tìm kiếm sản phẩm để so sánh</h3>
                <p className="text-[11px] text-gray-500">
                  Chọn một mẫu laptop cùng loại để đưa vào bảng so sánh cấu hình
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Search Input */}
            <div className="p-4 border-b border-gray-100 bg-gray-50">
              <div className="relative">
                <input
                  type="text"
                  autoFocus
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Nhập từ khóa tìm sản phẩm (VD: Asus vivobook, Lenovo, Dell...)"
                  className="w-full h-10 pl-9 pr-3.5 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Suggestions list */}
            <div className="p-2 max-h-72 overflow-y-auto divide-y divide-gray-100">
              {filteredSuggestions.length > 0 ? (
                filteredSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => handleSelectSuggestedProduct(prod)}
                    className="p-2.5 flex items-center justify-between hover:bg-red-50/50 rounded-md cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded flex items-center justify-center shrink-0 p-1">
                        {prod.images && prod.images[0] ? (
                          <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-contain" />
                        ) : (
                          <span className="text-[9px] text-gray-400">Ảnh</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-gray-900 group-hover:text-red-600 truncate">
                          {prod.name}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">
                          {prod.specs?.cpu || prod.brand}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <div className="text-xs font-bold text-red-600">{formatPrice(prod.price)}</div>
                      <span className="text-[10px] text-blue-600 font-medium group-hover:underline">
                        + Chọn so sánh
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-gray-500">
                  Không tìm thấy sản phẩm phù hợp với từ khóa &ldquo;{searchKeyword}&rdquo;.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-gray-50 border-t border-gray-100 text-right">
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

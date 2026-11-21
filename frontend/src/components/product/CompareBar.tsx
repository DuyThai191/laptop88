"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X, Plus, ChevronDown, ChevronUp, Trash2, ArrowRight, RefreshCw } from "lucide-react";
import { useCompare, MAX_COMPARE_ITEMS } from "@/lib/compare-context";
import { formatPrice } from "@/lib/utils";
import { CompareSuggestion } from "@/types";
import CompareSearchModal from "@/components/product/CompareSearchModal";

export default function CompareBar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    compareItems,
    isHydrated,
    isOpenBar,
    setIsOpenBar,
    addToCompare,
    replaceSecondCompare,
    removeFromCompare,
    clearCompare,
  } = useCompare();

  const [searchMode, setSearchMode] = useState<"add" | "replace" | null>(null);

  // Ẩn thanh so sánh cố định khi chưa hydrate, chưa có sản phẩm hoặc đang ở trang /so-sanh
  if (!isHydrated || compareItems.length === 0 || pathname === "/so-sanh") {
    return null;
  }

  const slot1 = compareItems[0];
  const slot2 = compareItems[1];

  const handleSelectSuggestion = (suggestion: CompareSuggestion) => {
    const slotItem = {
      id: suggestion.id,
      name: suggestion.name,
      slug: suggestion.slug,
      imageUrl: suggestion.imageUrl || undefined,
      price: suggestion.price,
      originalPrice: suggestion.originalPrice,
      brand: suggestion.brand,
      categoryId: suggestion.categoryId,
      categoryName: suggestion.categoryName,
      compareGroup: suggestion.compareGroup,
      compareGroupLabel: suggestion.compareGroupLabel,
    };

    const res =
      searchMode === "replace" ? replaceSecondCompare(slotItem) : addToCompare(slotItem);
    if (res.success) {
      setSearchMode(null);
    }
  };

  const handleGoToCompare = () => {
    if (compareItems.length < MAX_COMPARE_ITEMS) return;
    const ids = compareItems.map((p) => p.id).join(",");
    router.push(`/so-sanh?ids=${ids}`);
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-red-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-2.5">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-gray-200 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 uppercase tracking-wide">
                Khung so sánh ({compareItems.length}/{MAX_COMPARE_ITEMS} sản phẩm)
              </span>
              {compareItems.length < MAX_COMPARE_ITEMS && (
                <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Chọn thêm 1 sản phẩm để so sánh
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
                <span>Xóa so sánh</span>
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

          {/* Body: 2 Slots */}
          {isOpenBar && (
            <div className="pt-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1 overflow-x-auto py-1">
                {/* Ô 1 */}
                <div className="w-56 sm:w-64 h-20 bg-gray-50 border border-gray-200 rounded-md p-2 flex items-center gap-2.5 relative shrink-0">
                  <button
                    type="button"
                    onClick={() => removeFromCompare(slot1.id)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 hover:bg-red-600 text-white rounded-full flex items-center justify-center cursor-pointer"
                    title="Xóa sản phẩm khỏi khung so sánh"
                    aria-label={`Xóa ${slot1.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="w-14 h-14 bg-white border border-gray-200 rounded flex items-center justify-center shrink-0 p-1">
                    {slot1.imageUrl ? (
                      <img
                        src={slot1.imageUrl}
                        alt={slot1.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[9px] text-gray-400">Ảnh</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-gray-900 line-clamp-2 leading-tight text-[11px]">
                      {slot1.name}
                    </div>
                    <div className="font-black text-red-600 text-xs mt-0.5">
                      {formatPrice(slot1.price)}
                    </div>
                  </div>
                </div>

                {/* Ô 2 */}
                {slot2 ? (
                  <div className="w-56 sm:w-64 h-20 bg-gray-50 border border-gray-200 rounded-md p-2 flex items-center gap-2.5 relative shrink-0">
                    <button
                      type="button"
                      onClick={() => removeFromCompare(slot2.id)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 hover:bg-red-600 text-white rounded-full flex items-center justify-center cursor-pointer"
                      title="Xóa sản phẩm khỏi khung so sánh"
                      aria-label={`Xóa ${slot2.name}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="w-14 h-14 bg-white border border-gray-200 rounded flex items-center justify-center shrink-0 p-1">
                      {slot2.imageUrl ? (
                        <img
                          src={slot2.imageUrl}
                          alt={slot2.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-gray-400">Ảnh</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="font-semibold text-gray-900 line-clamp-2 leading-tight text-[11px]">
                        {slot2.name}
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="font-black text-red-600 text-xs">
                          {formatPrice(slot2.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSearchMode("replace")}
                          className="text-[10px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                          title="Đổi sản phẩm ở ô 2"
                        >
                          <RefreshCw className="w-2.5 h-2.5" />
                          <span>Đổi</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchMode("add")}
                    className="w-56 sm:w-64 h-20 border-2 border-dashed border-gray-300 hover:border-red-600 rounded-md flex flex-col items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50/20 transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-5 h-5 mb-0.5" />
                    <span className="text-xs font-semibold">Thêm sản phẩm</span>
                  </button>
                )}
              </div>

              {/* Nút "So sánh ngay" chỉ hiện khi đủ 2 sản phẩm */}
              {compareItems.length === MAX_COMPARE_ITEMS && (
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={handleGoToCompare}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-md font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>So sánh ngay</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <CompareSearchModal
        open={searchMode !== null}
        baseProductId={slot1.id}
        baseProductGroupLabel={slot1.compareGroupLabel || slot1.categoryName}
        excludeIds={compareItems.map((i) => i.id)}
        title={
          searchMode === "replace"
            ? "Đổi sản phẩm so sánh ở ô 2"
            : "Tìm kiếm sản phẩm để so sánh"
        }
        onSelect={handleSelectSuggestion}
        onClose={() => setSearchMode(null)}
      />
    </>
  );
}

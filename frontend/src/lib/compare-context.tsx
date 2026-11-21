"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { CompareSlotItem, Product } from "@/types";

export const MAX_COMPARE_ITEMS = 2;
const STORAGE_KEY = "laptop88_compare";

export interface CompareActionResult {
  success: boolean;
  code?: "ADDED" | "REPLACED" | "DUPLICATE" | "LIMIT_EXCEEDED" | "GROUP_MISMATCH";
  message: string;
}

interface CompareNotice {
  type: "info" | "error" | "success";
  text: string;
}

interface CompareContextType {
  compareItems: CompareSlotItem[];
  isHydrated: boolean;
  isOpenBar: boolean;
  setIsOpenBar: (open: boolean) => void;
  isInCompare: (productId: number) => boolean;
  addToCompare: (product: Product | CompareSlotItem) => CompareActionResult;
  replaceSecondCompare: (product: Product | CompareSlotItem) => CompareActionResult;
  removeFromCompare: (productId: number) => void;
  clearCompare: () => void;
  showNotice: (text: string, type?: "info" | "error" | "success") => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

function toSlotItem(input: Product | CompareSlotItem): CompareSlotItem {
  if ("images" in input) {
    return {
      id: input.id,
      name: input.name,
      slug: input.slug,
      imageUrl: input.images && input.images.length > 0 ? input.images[0] : undefined,
      price: input.promotionalPrice ?? input.price,
      originalPrice: input.originalPrice,
      brand: input.brand,
      categoryId: input.categoryId,
      categoryName: input.categoryName,
      compareGroup: input.compareGroup,
      compareGroupLabel: input.compareGroupLabel,
    };
  }
  return {
    id: input.id,
    name: input.name,
    slug: input.slug,
    imageUrl: input.imageUrl,
    price: input.price,
    originalPrice: input.originalPrice,
    brand: input.brand,
    categoryId: input.categoryId,
    categoryName: input.categoryName,
    compareGroup: input.compareGroup,
    compareGroupLabel: input.compareGroupLabel,
  };
}

function isValidStoredItem(item: unknown): item is CompareSlotItem {
  if (!item || typeof item !== "object") return false;
  const obj = item as Record<string, unknown>;
  return typeof obj.id === "number" && typeof obj.name === "string";
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareItems, setCompareItems] = useState<CompareSlotItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOpenBar, setIsOpenBar] = useState(false);
  const [notice, setNotice] = useState<CompareNotice | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = useCallback((text: string, type: "info" | "error" | "success" = "info") => {
    setNotice({ type, text });
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = setTimeout(() => {
      setNotice(null);
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Load from localStorage after mount to avoid hydration mismatch
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const normalized: CompareSlotItem[] = parsed
            .filter(isValidStoredItem)
            .slice(0, MAX_COMPARE_ITEMS)
            .map((raw) => {
              const maybeProduct = raw as Product & CompareSlotItem;
              return {
                id: maybeProduct.id,
                name: maybeProduct.name,
                slug: maybeProduct.slug || `product-${maybeProduct.id}`,
                imageUrl:
                  maybeProduct.imageUrl ||
                  (Array.isArray(maybeProduct.images) ? maybeProduct.images[0] : undefined),
                price: Number(maybeProduct.promotionalPrice ?? maybeProduct.price ?? 0),
                originalPrice: maybeProduct.originalPrice
                  ? Number(maybeProduct.originalPrice)
                  : undefined,
                brand: maybeProduct.brand,
                categoryId: maybeProduct.categoryId,
                categoryName: maybeProduct.categoryName,
                compareGroup: maybeProduct.compareGroup,
                compareGroupLabel: maybeProduct.compareGroupLabel,
              };
            });
          setCompareItems(normalized);
          if (normalized.length > 0) {
            setIsOpenBar(true);
          }
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist only after initial hydration completes
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // ignore storage quota errors
    }
  }, [compareItems, isHydrated]);

  const isInCompare = useCallback(
    (productId: number) => isHydrated && compareItems.some((item) => item.id === productId),
    [compareItems, isHydrated]
  );

  const addToCompare = useCallback(
    (rawProduct: Product | CompareSlotItem): CompareActionResult => {
      const slotItem = toSlotItem(rawProduct);

      if (compareItems.some((item) => item.id === slotItem.id)) {
        const message = "Sản phẩm này đã có trong khung so sánh.";
        showNotice(message, "info");
        setIsOpenBar(true);
        return { success: false, code: "DUPLICATE", message };
      }

      if (compareItems.length >= MAX_COMPARE_ITEMS) {
        const message =
          "Chỉ có thể so sánh tối đa 2 sản phẩm. Hãy xóa một sản phẩm khỏi khung so sánh.";
        showNotice(message, "error");
        setIsOpenBar(true);
        return { success: false, code: "LIMIT_EXCEEDED", message };
      }

      if (compareItems.length > 0) {
        const first = compareItems[0];
        if (first.compareGroup && slotItem.compareGroup && first.compareGroup !== slotItem.compareGroup) {
          const message = "Chỉ có thể so sánh các sản phẩm cùng loại";
          showNotice(message, "error");
          return { success: false, code: "GROUP_MISMATCH", message };
        }
      }

      const updated = [...compareItems, slotItem];
      setCompareItems(updated);
      setIsOpenBar(true);
      return {
        success: true,
        code: "ADDED",
        message: `Đã thêm "${slotItem.name}" vào khung so sánh.`,
      };
    },
    [compareItems, showNotice]
  );

  const replaceSecondCompare = useCallback(
    (rawProduct: Product | CompareSlotItem): CompareActionResult => {
      const slotItem = toSlotItem(rawProduct);

      if (compareItems.length === 0) {
        setCompareItems([slotItem]);
        setIsOpenBar(true);
        return { success: true, code: "ADDED", message: `Đã thêm "${slotItem.name}" vào khung so sánh.` };
      }

      const first = compareItems[0];
      if (first.id === slotItem.id) {
        const message = "Sản phẩm này đã có trong khung so sánh.";
        showNotice(message, "info");
        return { success: false, code: "DUPLICATE", message };
      }

      if (first.compareGroup && slotItem.compareGroup && first.compareGroup !== slotItem.compareGroup) {
        const message = "Chỉ có thể so sánh các sản phẩm cùng loại";
        showNotice(message, "error");
        return { success: false, code: "GROUP_MISMATCH", message };
      }

      const updated = [first, slotItem];
      setCompareItems(updated);
      setIsOpenBar(true);
      return {
        success: true,
        code: "REPLACED",
        message: `Đã chọn "${slotItem.name}" để so sánh.`,
      };
    },
    [compareItems, showNotice]
  );

  const removeFromCompare = useCallback((productId: number) => {
    setCompareItems((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareItems([]);
    setIsOpenBar(false);
  }, []);

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        isHydrated,
        isOpenBar,
        setIsOpenBar,
        isInCompare,
        addToCompare,
        replaceSecondCompare,
        removeFromCompare,
        clearCompare,
        showNotice,
      }}
    >
      {children}

      {/* Thông báo nhẹ toàn cục cho thao tác so sánh */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-20 right-4 z-[60] max-w-sm rounded-md border px-3.5 py-2.5 text-xs shadow-sm flex items-start gap-2 ${
            notice.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : notice.type === "success"
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-white border-gray-200 text-gray-800"
          }`}
        >
          {notice.type === "error" ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          ) : notice.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-600" />
          ) : (
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
          )}
          <span className="flex-1 leading-snug font-medium">{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-gray-400 hover:text-gray-700 cursor-pointer shrink-0"
            aria-label="Đóng thông báo"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}

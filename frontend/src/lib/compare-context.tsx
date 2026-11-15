"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product } from "@/types";

interface CompareContextType {
  compareItems: Product[];
  isOpenBar: boolean;
  setIsOpenBar: (open: boolean) => void;
  addToCompare: (product: Product) => { success: boolean; message: string };
  removeFromCompare: (productId: number) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareItems, setCompareItems] = useState<Product[]>([]);
  const [isOpenBar, setIsOpenBar] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("laptop88_compare");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCompareItems(parsed);
          if (parsed.length > 0) setIsOpenBar(true);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("laptop88_compare", JSON.stringify(compareItems));
    } catch {
      // ignore
    }
  }, [compareItems]);

  const addToCompare = (product: Product): { success: boolean; message: string } => {
    // 1. Kiểm tra sản phẩm đã có trong danh sách chưa
    if (compareItems.some((item) => item.id === product.id)) {
      return { success: false, message: `Sản phẩm "${product.name}" đã có trong danh sách so sánh` };
    }

    // 2. Kiểm tra số lượng tối đa (báo cáo use case 2.2.4: tối đa 3 sản phẩm)
    if (compareItems.length >= 3) {
      return { success: false, message: "Chỉ cho phép so sánh tối đa 3 sản phẩm cùng lúc" };
    }

    // 3. Kiểm tra so sánh cùng loại (laptop với laptop, phụ kiện với phụ kiện)
    if (compareItems.length > 0) {
      const firstItem = compareItems[0];
      const isFirstLaptop = firstItem.categoryId && firstItem.categoryId < 200;
      const isNewLaptop = product.categoryId && product.categoryId < 200;
      if (isFirstLaptop !== isNewLaptop) {
        return { success: false, message: "Chỉ có thể so sánh các sản phẩm cùng loại" };
      }
    }

    const updated = [...compareItems, product];
    setCompareItems(updated);
    setIsOpenBar(true);
    return { success: true, message: `Đã thêm "${product.name}" vào khung so sánh` };
  };

  const removeFromCompare = (productId: number) => {
    setCompareItems((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCompare = () => {
    setCompareItems([]);
    setIsOpenBar(false);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        isOpenBar,
        setIsOpenBar,
        addToCompare,
        removeFromCompare,
        clearCompare,
      }}
    >
      {children}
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

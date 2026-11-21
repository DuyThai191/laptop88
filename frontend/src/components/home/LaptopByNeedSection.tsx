"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/types";
import { LAPTOP_NEED_TABS, LAPTOP_NEED_LIMIT } from "@/lib/home-config";
import { useCategoriesTree, findSubCategoryByKeywords } from "@/lib/categories";

export default function LaptopByNeedSection() {
  const { categories: categoriesTree, loaded: categoriesLoaded } = useCategoriesTree();
  const [activeTabId, setActiveTabId] = useState<string>(LAPTOP_NEED_TABS[0].id);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const activeTab =
    LAPTOP_NEED_TABS.find((t) => t.id === activeTabId) || LAPTOP_NEED_TABS[0];

  const matchedSubCat = useMemo(
    () => findSubCategoryByKeywords(categoriesTree, [...activeTab.categoryKeywords]),
    [categoriesTree, activeTab.categoryKeywords]
  );

  const resolvedQuery = matchedSubCat
    ? `category=${matchedSubCat.id}`
    : activeTab.fallbackQuery || "";

  const resolvedSeeAllUrl = matchedSubCat
    ? `/laptop?category=${matchedSubCat.id}`
    : activeTab.fallbackQuery
    ? `/laptop?${activeTab.fallbackQuery}`
    : "/laptop";

  useEffect(() => {
    if (!categoriesLoaded) return;

    const controller = new AbortController();
    setLoading(true);
    const qs = resolvedQuery
      ? `${resolvedQuery}&size=${LAPTOP_NEED_LIMIT}`
      : `size=${LAPTOP_NEED_LIMIT}`;

    fetch(`/api/products?${qs}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data?.data?.items)) {
          setProducts(data.data.items);
        } else if (Array.isArray(data?.data)) {
          setProducts(data.data);
        } else {
          setProducts([]);
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setProducts([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [resolvedQuery, categoriesLoaded]);

  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header & Link Xem tất cả */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-3.5 gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Laptop theo nhu cầu
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Chọn nhanh phân khúc laptop phù hợp nhất với mục đích sử dụng của bạn
            </p>
          </div>
          <Link
            href={resolvedSeeAllUrl}
            className="text-xs font-semibold text-gray-700 hover:text-red-600 inline-flex items-center gap-1 self-start sm:self-auto transition-colors"
          >
            <span>Xem tất cả {activeTab.label}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Filter Tabs (CSS scroll-snap trên mobile) */}
        <div className="flex items-center gap-1.5 mb-4 border-b border-gray-200 pb-2.5 overflow-x-auto snap-x snap-mandatory no-scrollbar">
          {LAPTOP_NEED_TABS.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTabId(tab.id)}
                className={`snap-start px-3.5 py-1.5 text-xs rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#ce181e] text-white font-bold shadow-2xs"
                    : "bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton (2 hàng x 4 cột = 8 cards) */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {Array.from({ length: LAPTOP_NEED_LIMIT }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-lg p-3 animate-pulse h-[335px] flex flex-col justify-between"
              >
                <div>
                  <div className="w-full aspect-[4/3] bg-gray-100 rounded-md mb-2.5" />
                  <div className="h-4 bg-gray-100 rounded w-11/12 mb-1.5" />
                  <div className="h-4 bg-gray-100 rounded w-2/3 mb-3" />
                  <div className="flex gap-1.5">
                    <div className="h-5 bg-gray-100 rounded w-16" />
                    <div className="h-5 bg-gray-100 rounded w-14" />
                    <div className="h-5 bg-gray-100 rounded w-16" />
                  </div>
                </div>
                <div className="pt-2 border-t border-gray-100">
                  <div className="h-3 bg-gray-100 rounded w-20 mb-1.5" />
                  <div className="h-5 bg-gray-100 rounded w-28" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && products.length === 0 && (
          <div className="bg-white border border-dashed border-gray-300 rounded-lg p-8 text-center">
            <PackageOpen className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-700">
              Chưa có sản phẩm nào trong mục {activeTab.label}
            </p>
          </div>
        )}

        {/* Product Grid: 2 hàng (4 cột x 2 hàng = 8 sản phẩm trên desktop) */}
        {!loading && products.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              {products.slice(0, LAPTOP_NEED_LIMIT).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-5 flex justify-center">
              <Link
                href={resolvedSeeAllUrl}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-gray-800 bg-white border border-gray-300 rounded-md hover:border-[#ce181e] hover:text-[#ce181e] transition-colors"
              >
                <span>Xem tất cả {activeTab.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

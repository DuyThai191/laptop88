"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/types";
import { HOME_CATEGORY_KEYWORDS, HOT_PRODUCTS_LIMIT } from "@/lib/home-config";
import {
  useCategoriesTree,
  findLaptopParentCategory,
  findSubCategoryByKeywords,
} from "@/lib/categories";

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "van-phong", label: "Laptop văn phòng" },
  { id: "gaming", label: "Laptop Gaming" },
  { id: "ai", label: "Laptop AI" },
] as const;

export default function HotProductsSection() {
  const { categories: categoriesTree, loaded: categoriesLoaded } = useCategoriesTree();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const laptopParent = useMemo(() => findLaptopParentCategory(categoriesTree), [categoriesTree]);
  const officeCat = useMemo(
    () => findSubCategoryByKeywords(categoriesTree, [...HOME_CATEGORY_KEYWORDS.LAPTOP_OFFICE]),
    [categoriesTree]
  );
  const gamingCat = useMemo(
    () => findSubCategoryByKeywords(categoriesTree, [...HOME_CATEGORY_KEYWORDS.LAPTOP_GAMING]),
    [categoriesTree]
  );

  const activeQuery = useMemo(() => {
    if (activeTab === "van-phong" && officeCat) {
      return `category=${officeCat.id}`;
    }
    if (activeTab === "gaming" && gamingCat) {
      return `category=${gamingCat.id}`;
    }
    if (activeTab === "ai" && laptopParent) {
      return `parentCategory=${laptopParent.id}&q=Ultra`;
    }
    return laptopParent ? `parentCategory=${laptopParent.id}` : "";
  }, [activeTab, laptopParent, officeCat, gamingCat]);

  useEffect(() => {
    if (!categoriesLoaded) return;

    const controller = new AbortController();
    setLoading(true);
    const qs = activeQuery
      ? `${activeQuery}&size=${HOT_PRODUCTS_LIMIT}`
      : `size=${HOT_PRODUCTS_LIMIT}`;

    fetch(`/api/products?${qs}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data?.data?.items)) {
          setProducts(data.data.items);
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
  }, [activeQuery, categoriesLoaded]);

  const seeAllHref = laptopParent
    ? `/laptop?parentCategory=${laptopParent.id}&sort=hot`
    : "/laptop?sort=hot";

  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-3.5 gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Sản phẩm hot
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Những lựa chọn nổi bật tại Laptop88
            </p>
          </div>
          <Link
            href={seeAllHref}
            className="text-xs font-semibold text-gray-700 hover:text-red-600 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 mb-4 border-b border-gray-200 pb-2 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-gray-900 text-white font-semibold"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-md p-3.5 animate-pulse min-h-[280px]">
                <div className="w-full aspect-[4/3] bg-gray-100 rounded-md mb-3" />
                <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/2 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-full mb-1" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && products.length === 0 && (
          <div className="bg-white border border-dashed border-gray-300 rounded-lg p-8 text-center">
            <PackageOpen className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-700">Chưa có sản phẩm nào trong mục này</p>
            <p className="text-xs text-gray-500 mt-1">Vui lòng vào trang Quản trị để thêm sản phẩm mới</p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {products.slice(0, HOT_PRODUCTS_LIMIT).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

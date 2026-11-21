"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/types";

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "van-phong", label: "Laptop văn phòng" },
  { id: "gaming", label: "Laptop Gaming" },
  { id: "ai", label: "Laptop AI" },
];

export default function HotProductsSection() {
  const [activeTab, setActiveTab] = useState("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?size=16")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          setProducts(data.data.items);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = products.filter((product) => {
    if (activeTab === "all") return true;
    if (activeTab === "van-phong") {
      return (
        product.tags?.includes("van-phong") ||
        product.categoryName?.toLowerCase().includes("văn phòng") ||
        product.categoryId === 103
      );
    }
    if (activeTab === "gaming") {
      return (
        product.tags?.includes("gaming") ||
        product.name.toLowerCase().includes("gaming") ||
        product.name.toLowerCase().includes("loq") ||
        product.name.toLowerCase().includes("nitro") ||
        product.categoryId === 102
      );
    }
    if (activeTab === "ai") {
      return (
        product.specs?.cpu?.toLowerCase().includes("ultra") ||
        product.specs?.cpu?.toLowerCase().includes("ai")
      );
    }
    return true;
  });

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
            href="/laptop?sort=hot"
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
        {!loading && filteredProducts.length === 0 && (
          <div className="bg-white border border-dashed border-gray-300 rounded-lg p-8 text-center">
            <PackageOpen className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-700">Chưa có sản phẩm nào trong mục này</p>
            <p className="text-xs text-gray-500 mt-1">Vui lòng vào trang Quản trị để thêm sản phẩm mới</p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {filteredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

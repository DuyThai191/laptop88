"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/types";

const BUDGET_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "under-15", label: "Dưới 15 triệu", max: 15000000 },
  { id: "15-20", label: "15 - 20 triệu", min: 15000000, max: 20000000 },
  { id: "over-20", label: "Trên 20 triệu", min: 20000000 },
];

export default function StudentOfficeSection() {
  const [activeTab, setActiveTab] = useState("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?size=24")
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
    const tabObj = BUDGET_TABS.find((t) => t.id === activeTab);
    if (!tabObj) return true;

    if (tabObj.max && !tabObj.min) {
      return product.price < tabObj.max;
    }
    if (tabObj.min && tabObj.max) {
      return product.price >= tabObj.min && product.price <= tabObj.max;
    }
    if (tabObj.min && !tabObj.max) {
      return product.price > tabObj.min;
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
              Laptop sinh viên – văn phòng
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Chọn cấu hình chuẩn cho học tập và công việc
            </p>
          </div>
          <Link
            href="/laptop?category=103"
            className="text-xs font-semibold text-gray-700 hover:text-red-600 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Budget Filter Tabs */}
        <div className="flex items-center gap-1.5 mb-4 border-b border-gray-200 pb-2 overflow-x-auto">
          {BUDGET_TABS.map((tab) => (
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
            <p className="text-sm font-medium text-gray-700">Chưa có sản phẩm nào trong phân khúc này</p>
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

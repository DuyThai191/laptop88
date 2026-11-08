"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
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
  const [products, setProducts] = useState<Product[]>(STUDENT_OFFICE_PRODUCTS);

  useEffect(() => {
    fetch("/api/products?size=16")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          setProducts(data.data.items);
        }
      })
      .catch(() => {});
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

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {filteredProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

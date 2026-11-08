"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Filter, SlidersHorizontal } from "lucide-react";
import { HOT_PRODUCTS, STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
import ProductCard from "@/components/home/ProductCard";
import { Product } from "@/types";

const FALLBACK_PRODUCTS: Product[] = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];

const BRANDS = ["Tất cả", "Dell", "HP", "Lenovo", "MSI", "Asus", "Acer"];
const PRICE_RANGES = [
  { label: "Tất cả mức giá", min: 0, max: Infinity },
  { label: "Dưới 15 triệu", min: 0, max: 15000000 },
  { label: "15 triệu - 20 triệu", min: 15000000, max: 20000000 },
  { label: "20 triệu - 25 triệu", min: 20000000, max: 25000000 },
  { label: "Trên 25 triệu", min: 25000000, max: Infinity },
];

function LaptopListing() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialBrand = searchParams.get("brand") || "Tất cả";

  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedPriceIndex, setSelectedPriceIndex] = useState(0);
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    // Attempt to load live products from Backend API
    fetch("/api/products?size=48")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          setProducts(data.data.items);
        }
      })
      .catch(() => {
        // Keep fallback products
      });
  }, []);

  const filtered = products.filter((prod) => {
    // Brand filter
    if (selectedBrand !== "Tất cả" && prod.brand?.toLowerCase() !== selectedBrand.toLowerCase()) {
      return false;
    }

    // Price filter
    const priceRange = PRICE_RANGES[selectedPriceIndex];
    if (prod.price < priceRange.min || prod.price > priceRange.max) return false;

    // Search query filter
    if (initialQuery) {
      const q = initialQuery.toLowerCase();
      const matchName = prod.name?.toLowerCase().includes(q);
      const matchBrand = prod.brand?.toLowerCase().includes(q);
      const matchCpu = prod.specs?.cpu?.toLowerCase().includes(q);
      if (!matchName && !matchBrand && !matchCpu) return false;
    }

    return true;
  });

  // Sort
  if (sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 font-medium">Laptop</span>
        {initialQuery && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-700">Tìm kiếm: &ldquo;{initialQuery}&rdquo;</span>
          </>
        )}
      </nav>

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar Filters */}
        <aside className="col-span-12 lg:col-span-3 space-y-5">
          {/* Brand Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-red-600" />
              <span>Hãng sản xuất</span>
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {BRANDS.map((brand) => {
                const isActive = selectedBrand === brand;
                return (
                  <button
                    key={brand}
                    onClick={() => setSelectedBrand(brand)}
                    className={`text-xs px-2.5 py-1 rounded border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-red-600 border-red-600 text-white font-semibold"
                        : "bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-red-600" />
              <span>Mức giá</span>
            </h3>
            <div className="space-y-1.5">
              {PRICE_RANGES.map((range, index) => {
                const isActive = selectedPriceIndex === index;
                return (
                  <label
                    key={range.label}
                    className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer select-none py-0.5"
                  >
                    <input
                      type="radio"
                      name="price-range"
                      checked={isActive}
                      onChange={() => setSelectedPriceIndex(index)}
                      className="text-red-600 focus:ring-red-500 h-3.5 w-3.5"
                    />
                    <span className={isActive ? "font-semibold text-red-600" : ""}>
                      {range.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <section className="col-span-12 lg:col-span-9">
          {/* Header Bar */}
          <div className="bg-white border border-gray-200 rounded-md p-3 mb-4 flex items-center justify-between gap-4">
            <div className="text-xs text-gray-600">
              Tìm thấy <strong className="text-gray-900 font-bold">{filtered.length}</strong> sản phẩm
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500">Sắp xếp:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-8 border border-gray-300 rounded px-2 bg-white text-gray-700 focus:outline-none focus:border-red-600 text-xs"
              >
                <option value="default">Nổi bật nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
              </select>
            </div>
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-md p-12 text-center text-xs text-gray-500">
              Không tìm thấy laptop phù hợp với bộ lọc đã chọn. Vui lòng thử chọn lại tiêu chí khác.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function LaptopPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-gray-400">Đang tải danh sách...</div>}>
      <LaptopListing />
    </Suspense>
  );
}

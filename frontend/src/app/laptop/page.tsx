"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Filter, SlidersHorizontal, Search, FolderTree, X, Check } from "lucide-react";
import { HOT_PRODUCTS, STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
import ProductCard from "@/components/home/ProductCard";
import { Product } from "@/types";

const FALLBACK_PRODUCTS: Product[] = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];

const BRANDS = ["Tất cả", "Dell", "HP", "Lenovo", "MSI", "Asus", "Acer"];

const LAPTOP_CATEGORIES = [
  { id: 0, name: "Tất cả danh mục", desc: "Toàn bộ dòng máy" },
  { id: 101, name: "Laptop Mới", desc: "Máy mới nguyên hộp" },
  { id: 102, name: "Laptop Gaming", desc: "Chuyên game & đồ họa nặng" },
  { id: 103, name: "Laptop Văn phòng", desc: "Học tập, làm việc mượt mà" },
  { id: 104, name: "Laptop Đồ họa", desc: "Thiết kế & dựng phim" },
  { id: 105, name: "Laptop Mỏng nhẹ", desc: "Thời thượng, pin bền" },
];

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
  const categoryParam = searchParams.get("category");
  const parentCategoryParam = searchParams.get("parentCategory");

  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(
    categoryParam ? Number(categoryParam) : 0
  );
  const [selectedPriceIndex, setSelectedPriceIndex] = useState(0);
  const [sortBy, setSortBy] = useState("default");

  // Đồng bộ state khi URL thay đổi (VD người dùng bấm từ Menu hoặc Pill ngoài trang chủ)
  useEffect(() => {
    if (categoryParam) {
      setSelectedCategoryId(Number(categoryParam));
    } else {
      setSelectedCategoryId(0);
    }
  }, [categoryParam]);

  useEffect(() => {
    if (initialBrand) {
      setSelectedBrand(initialBrand);
    }
  }, [initialBrand]);

  useEffect(() => {
    // Attempt to load live products from Backend API with URL parameters
    const params = new URLSearchParams();
    params.set("size", "48");
    if (categoryParam && categoryParam !== "0") {
      params.set("category", categoryParam);
    }
    if (parentCategoryParam) {
      params.set("parentCategory", parentCategoryParam);
    }
    if (initialBrand && initialBrand !== "Tất cả") {
      params.set("brand", initialBrand);
    }
    if (initialQuery) {
      params.set("q", initialQuery);
    }

    fetch(`/api/products?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          setProducts(data.data.items);
        }
      })
      .catch(() => {
        // Keep fallback products
      });
  }, [categoryParam, parentCategoryParam, initialBrand, initialQuery]);

  const filtered = products.filter((prod) => {
    // Category filter
    if (selectedCategoryId !== 0) {
      if (prod.categoryId && prod.categoryId !== selectedCategoryId) {
        return false;
      }
      if (!prod.categoryId) {
        const catObj = LAPTOP_CATEGORIES.find((c) => c.id === selectedCategoryId);
        if (catObj && prod.categoryName && !prod.categoryName.toLowerCase().includes(catObj.name.toLowerCase())) {
          return false;
        }
      }
    }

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

  const activeCategory = LAPTOP_CATEGORIES.find((c) => c.id === selectedCategoryId);

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link
          href="/laptop"
          onClick={() => {
            setSelectedCategoryId(0);
            setSelectedBrand("Tất cả");
          }}
          className={`hover:text-red-600 ${selectedCategoryId === 0 && !initialQuery ? "text-gray-900 font-medium" : ""}`}
        >
          Laptop
        </Link>
        {activeCategory && activeCategory.id !== 0 && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-red-600 font-bold">{activeCategory.name}</span>
          </>
        )}
        {initialQuery && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-700">Tìm kiếm: &ldquo;{initialQuery}&rdquo;</span>
          </>
        )}
      </nav>

      {/* Page Title / Search Results Header (Hình 3.1.3) */}
      {initialQuery ? (
        <div className="bg-white border border-gray-200 rounded-md p-4 mb-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-red-600 font-bold uppercase tracking-wider mb-1">
            <Search className="w-3.5 h-3.5" />
            <span>Kết quả tìm kiếm sản phẩm</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Kết quả tìm kiếm: &ldquo;{initialQuery}&rdquo;
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Tìm thấy {filtered.length} sản phẩm phù hợp theo tên, thương hiệu hoặc thông số kỹ thuật
          </p>
        </div>
      ) : (
        <div className="mb-4">
          <h1 className="text-xl font-black text-gray-900 tracking-tight">
            {activeCategory && activeCategory.id !== 0
              ? `${activeCategory.name} chính hãng`
              : "Tất cả sản phẩm Laptop chính hãng"}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {activeCategory && activeCategory.id !== 0
              ? `${activeCategory.desc} – Phân phối chính hãng giá tốt nhất tại Laptop88`
              : "Phân phối chính hãng các dòng laptop văn phòng, mỏng nhẹ và laptop gaming giá tốt nhất"}
          </p>
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar Filters */}
        <aside className="col-span-12 lg:col-span-3 space-y-5">
          {/* Category Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <FolderTree className="w-3.5 h-3.5 text-red-600" />
                <span>Danh mục laptop</span>
              </h3>
              {selectedCategoryId !== 0 && (
                <button
                  onClick={() => setSelectedCategoryId(0)}
                  className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>
            <div className="space-y-1">
              {LAPTOP_CATEGORIES.map((cat) => {
                const isActive = selectedCategoryId === cat.id;
                const count = cat.id === 0
                  ? products.length
                  : products.filter(
                      (p) =>
                        p.categoryId === cat.id ||
                        (p.categoryName && p.categoryName.toLowerCase().includes(cat.name.toLowerCase()))
                    ).length;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`w-full text-left text-xs px-2.5 py-2 rounded-md transition-colors flex items-center justify-between cursor-pointer ${
                      isActive
                        ? "bg-red-50 text-red-600 font-bold border border-red-200"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[11px] font-mono text-gray-400">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-red-600" />
                <span>Hãng sản xuất</span>
              </h3>
              {selectedBrand !== "Tất cả" && (
                <button
                  onClick={() => setSelectedBrand("Tất cả")}
                  className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>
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

          {/* Active Filter Tags */}
          {(selectedCategoryId !== 0 || selectedBrand !== "Tất cả" || selectedPriceIndex !== 0) && (
            <div className="flex flex-wrap items-center gap-2 mb-4 bg-gray-50 border border-gray-200 rounded-md p-2.5 text-xs">
              <span className="text-gray-500 font-medium">Đang lọc theo:</span>

              {selectedCategoryId !== 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-300 rounded-md text-red-600 font-semibold shadow-2xs">
                  <span>Danh mục: {activeCategory?.name}</span>
                  <button onClick={() => setSelectedCategoryId(0)} className="hover:text-red-800 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedBrand !== "Tất cả" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-300 rounded-md text-red-600 font-semibold shadow-2xs">
                  <span>Hãng: {selectedBrand}</span>
                  <button onClick={() => setSelectedBrand("Tất cả")} className="hover:text-red-800 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedPriceIndex !== 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-300 rounded-md text-red-600 font-semibold shadow-2xs">
                  <span>Giá: {PRICE_RANGES[selectedPriceIndex].label}</span>
                  <button onClick={() => setSelectedPriceIndex(0)} className="hover:text-red-800 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <button
                onClick={() => {
                  setSelectedCategoryId(0);
                  setSelectedBrand("Tất cả");
                  setSelectedPriceIndex(0);
                }}
                className="text-[11px] text-gray-500 hover:text-red-600 underline ml-auto cursor-pointer"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          )}

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-md p-12 text-center text-xs text-gray-600 space-y-3 shadow-xs">
              <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <div className="text-base font-bold text-gray-900">
                Không tìm thấy sản phẩm phù hợp
              </div>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                {initialQuery
                  ? `Không có sản phẩm nào khớp với từ khóa "${initialQuery}" và các tiêu chí lọc đã chọn.`
                  : "Không có sản phẩm nào phù hợp với bộ lọc hiện tại."}
                {" "}Quý khách vui lòng thử tìm theo thương hiệu (Dell, HP, Lenovo...) hoặc chọn lại tiêu chí lọc.
              </p>
              <div className="pt-2">
                <Link
                  href="/laptop"
                  onClick={() => {
                    setSelectedBrand("Tất cả");
                    setSelectedPriceIndex(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded text-xs transition-colors cursor-pointer"
                >
                  <span>Xem tất cả laptop</span>
                </Link>
              </div>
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

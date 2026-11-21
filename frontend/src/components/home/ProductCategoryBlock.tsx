"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/types";
import { useCategoriesTree, findParentCategoryByKeywords } from "@/lib/categories";

interface CategoryTabItem {
  label: string;
  categoryFilter: string;
  seeAllUrl?: string;
}

interface ProductCategoryBlockProps {
  id: string;
  title: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerPriceTag?: string;
  bannerImage?: string;
  bannerGradient: string;
  bannerTextColor?: string;
  brands: string[];
  filterByNameKeywords?: string[]; // Giải pháp tạm khi backend chưa tách danh mục con riêng (vd: Macbook Air, Macbook Pro)
  categoryTabs?: CategoryTabItem[];
  categoryFilter?: string;
  parentCategoryKeywords?: readonly string[];
  seeAllUrl: string;
  minItemsToRender?: number;
}

export default function ProductCategoryBlock({
  id,
  title,
  bannerTitle,
  bannerSubtitle,
  bannerPriceTag,
  bannerImage,
  bannerGradient,
  bannerTextColor = "text-white",
  brands,
  filterByNameKeywords = [],
  categoryTabs,
  categoryFilter = "",
  parentCategoryKeywords,
  seeAllUrl,
  minItemsToRender = 0,
}: ProductCategoryBlockProps) {
  const { categories: categoriesTree, loaded: categoriesLoaded } = useCategoriesTree();
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [activeBrand, setActiveBrand] = useState("Tất cả");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const matchedParent =
    parentCategoryKeywords && parentCategoryKeywords.length > 0
      ? findParentCategoryByKeywords(categoriesTree, [...parentCategoryKeywords])
      : undefined;

  const resolvedCategoryFilter = matchedParent
    ? `parentCategory=${matchedParent.id}`
    : categoryFilter;

  const resolvedSeeAllUrl = matchedParent
    ? `/laptop?parentCategory=${matchedParent.id}`
    : seeAllUrl;

  const currentCategoryFilter =
    categoryTabs && categoryTabs.length > 0
      ? categoryTabs[activeCategoryIdx]?.categoryFilter || resolvedCategoryFilter
      : resolvedCategoryFilter;

  const currentSeeAllUrl =
    categoryTabs && categoryTabs.length > 0
      ? categoryTabs[activeCategoryIdx]?.seeAllUrl || resolvedSeeAllUrl
      : resolvedSeeAllUrl;

  useEffect(() => {
    if (parentCategoryKeywords && parentCategoryKeywords.length > 0 && !categoriesLoaded) {
      return;
    }
    if (parentCategoryKeywords && parentCategoryKeywords.length > 0 && !matchedParent) {
      setProducts([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const query = currentCategoryFilter ? `${currentCategoryFilter}&size=15` : "size=15";
    fetch(`/api/products?${query}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data?.items && Array.isArray(json.data.items)) {
          setProducts(json.data.items);
        } else if (Array.isArray(json?.data)) {
          setProducts(json.data);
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
  }, [currentCategoryFilter, categoriesLoaded, matchedParent, parentCategoryKeywords]);

  // Lọc sản phẩm theo hãng đang chọn (hoặc theo từ khóa tên sản phẩm đối với giải pháp tạm filterByNameKeywords)
  const filteredProducts = products.filter((p) => {
    if (activeBrand === "Tất cả") return true;
    const isNameKeyword = filterByNameKeywords.some(
      (kw) => kw.toLowerCase() === activeBrand.toLowerCase()
    );
    if (isNameKeyword) {
      return p.name?.toLowerCase().includes(activeBrand.toLowerCase());
    }
    return p.brand?.toLowerCase() === activeBrand.toLowerCase();
  });

  // Hiển thị tối đa 5 sản phẩm như trong thiết kế mẫu
  const displayProducts = filteredProducts.slice(0, 5);

  // Nếu có yêu cầu số sản phẩm tối thiểu: không render gì khi chưa tải xong hoặc không đủ số lượng
  if (minItemsToRender > 0 && (loading || products.length < minItemsToRender)) {
    return null;
  }

  return (
    <section className="py-4">
      <div className="max-w-7xl mx-auto px-4">
        {/* 1. Banner Ngang của Khối (Chuẩn theo ảnh mẫu Laptop88, thu gọn chiều cao chỉ che nền, không cắt vào bố cục chữ và máy) */}
        <div className="mb-3 rounded-lg overflow-hidden border border-gray-200 shadow-2xs group relative bg-gray-950">
          {bannerImage ? (
            <Link
              href={currentSeeAllUrl}
              className="block w-full relative overflow-hidden group aspect-[2048/365]"
            >
              <img
                src={bannerImage}
                alt={bannerTitle}
                className="w-full h-full object-cover object-center group-hover:scale-[1.008] transition-transform duration-300 block"
                loading="lazy"
              />

              {/* Nút 'Khám phá ngay' đặt chuẩn xác tại vị trí logo Gemini để che kín 100% và tạo điểm nhấn chuyển hướng */}
              <div className="absolute bottom-[6%] right-[2.5%] sm:bottom-[7%] sm:right-[3.5%] z-10 flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 bg-[#ce181e] hover:bg-[#b01318] text-white text-[11px] sm:text-xs font-bold rounded-md shadow-lg border border-white/20 transition-all duration-200 group-hover:scale-105 select-none">
                <span>Khám phá ngay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ) : (
            <Link
              href={currentSeeAllUrl}
              className={`block w-full py-4 px-6 sm:px-8 bg-gradient-to-r ${bannerGradient} ${bannerTextColor} relative overflow-hidden transition-all duration-200 group-hover:brightness-105`}
            >
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                      {bannerTitle}
                    </span>
                    {bannerPriceTag && (
                      <span className="text-xs sm:text-sm font-extrabold px-2.5 py-0.5 rounded-full bg-amber-400 text-gray-950 shadow-xs">
                        {bannerPriceTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-medium opacity-90">
                    {bannerSubtitle}
                  </p>
                </div>

                <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-white/15 backdrop-blur-xs text-xs font-semibold hover:bg-white/25 transition-colors self-start sm:self-auto border border-white/20">
                  <span>Khám phá ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full pointer-events-none" />
              <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-24 h-24 bg-white/5 rounded-full pointer-events-none" />
            </Link>
          )}
        </div>

        {/* 2. Thanh lọc danh mục con / hãng phụ & Nút "Xem tất cả" nhỏ bên phải */}
        <div className="flex items-center justify-between gap-3 mb-3.5 pb-2 border-b border-gray-100">
          {/* Category Tabs & Brand Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar">
            {categoryTabs && categoryTabs.length > 0 && (
              <>
                {categoryTabs.map((tab, idx) => {
                  const isActiveCat = activeCategoryIdx === idx;
                  return (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => {
                        setActiveCategoryIdx(idx);
                        setActiveBrand("Tất cả");
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        isActiveCat
                          ? "bg-[#ce181e] text-white shadow-2xs"
                          : "bg-red-50 text-[#ce181e] hover:bg-red-100"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
                <span className="h-4 w-px bg-gray-200 mx-1 shrink-0" />
              </>
            )}

            {brands.map((brand) => {
              const isActive = activeBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setActiveBrand(brand)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? "bg-gray-900 text-white shadow-2xs"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>

          {/* Nút Xem tất cả nhỏ ở bên phải */}
          <Link
            href={currentSeeAllUrl}
            className="text-xs font-semibold text-gray-600 hover:text-red-600 inline-flex items-center gap-0.5 shrink-0 transition-colors"
          >
            <span>Xem tất cả</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3. Grid 5 sản phẩm ngang (Chuẩn theo ảnh chụp Laptop88) */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-lg p-3.5 animate-pulse min-h-[340px]"
              >
                <div className="w-full aspect-[4/3] bg-gray-100 rounded-md mb-3" />
                <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/2 mb-3" />
                <div className="space-y-1 mb-4">
                  <div className="h-2.5 bg-gray-100 rounded w-full" />
                  <div className="h-2.5 bg-gray-100 rounded w-5/6" />
                  <div className="h-2.5 bg-gray-100 rounded w-4/6" />
                </div>
                <div className="h-5 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : displayProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-md py-10 px-4 text-center">
            <p className="text-xs text-gray-500 font-medium">
              Chưa có sản phẩm nào thuộc mục &ldquo;{activeBrand}&rdquo; trong CSDL.
            </p>
            <Link
              href={currentSeeAllUrl}
              className="inline-block mt-2 text-xs font-bold text-red-600 hover:underline"
            >
              Xem tất cả sản phẩm liên quan &rarr;
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

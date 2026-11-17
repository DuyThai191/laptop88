"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";

interface SubCategoryItem {
  id: number;
  name: string;
}

interface ParentCategoryItem {
  id: number;
  name: string;
  categories?: SubCategoryItem[];
}

// Fallback chuẩn 100% theo CSDL MySQL (dùng khi Backend chưa khởi động)
const DEFAULT_CATEGORIES: ParentCategoryItem[] = [
  {
    id: 1,
    name: "Máy tính xách tay",
    categories: [
      { id: 101, name: "Laptop Mới" },
      { id: 102, name: "Laptop Gaming" },
      { id: 103, name: "Laptop Văn phòng" },
      { id: 104, name: "Laptop Đồ họa" },
      { id: 105, name: "Laptop Mỏng nhẹ" },
    ],
  },
  {
    id: 2,
    name: "Linh kiện PC",
    categories: [
      { id: 201, name: "CPU - Bộ vi xử lý" },
      { id: 202, name: "RAM máy tính" },
      { id: 203, name: "Ổ cứng SSD" },
    ],
  },
  {
    id: 3,
    name: "PC - Máy tính để bàn",
    categories: [
      { id: 301, name: "PC Văn phòng S88" },
      { id: 302, name: "PC Gaming" },
    ],
  },
  {
    id: 4,
    name: "Màn hình máy tính",
    categories: [],
  },
  {
    id: 5,
    name: "Bàn ghế gaming",
    categories: [],
  },
  {
    id: 6,
    name: "Phụ kiện máy tính",
    categories: [
      { id: 601, name: "Chuột máy tính" },
      { id: 602, name: "Bàn phím cơ" },
    ],
  },
  {
    id: 7,
    name: "Phụ kiện điện thoại",
    categories: [],
  },
  {
    id: 8,
    name: "Máy tính bảng",
    categories: [],
  },
];

export default function HeroSection() {
  const [categories, setCategories] = useState<ParentCategoryItem[]>(DEFAULT_CATEGORIES);
  const [hoveredCategory, setHoveredCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Gọi trực tiếp API Backend lấy danh mục sống từ MySQL
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: ParentCategoryItem[] = json.data.map((p: any) => ({
            id: p.id,
            name: p.name,
            categories: (p.categories || []).map((c: any) => ({
              id: c.id,
              name: c.name,
            })),
          }));
          setCategories(mapped);
        }
      })
      .catch(() => {
        // Nếu Backend chưa bật, dùng DEFAULT_CATEGORIES
      });
  }, []);

  const activeCat = categories.find((c) => c.id === hoveredCategory);

  return (
    <section className="pt-3 pb-2">
      <div className="max-w-7xl mx-auto px-4">
        {/* 2-Column Hero Grid: 3 cols for Category Menu + 9 cols for Big Promo Banner */}
        <div className="grid grid-cols-12 gap-3.5 relative">
          {/* Col 1: Vertical Category Menu (Width: 3 cols = 260px) */}
          <div
            className="col-span-12 lg:col-span-3 bg-white border border-gray-200 rounded-md shadow-2xs relative z-20 min-h-[340px] flex flex-col justify-between"
            onMouseLeave={() => setHoveredCategory(null)}
          >
            <ul className="divide-y divide-gray-100 text-xs">
              {categories.map((cat) => {
                const isHovered = hoveredCategory === cat.id;
                return (
                  <li
                    key={cat.id}
                    onMouseEnter={() => setHoveredCategory(cat.id)}
                  >
                    <Link
                      href={`/laptop?parentCategory=${cat.id}`}
                      className={`flex items-center justify-between px-3.5 py-2.5 transition-colors group ${
                        isHovered
                          ? "bg-red-50 text-red-600 font-bold"
                          : "text-gray-700 hover:text-red-600 hover:bg-gray-50"
                      }`}
                    >
                      <span className="font-medium">{cat.name}</span>
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-transform ${
                          isHovered
                            ? "text-red-600 translate-x-1"
                            : "text-gray-400 group-hover:text-red-600 group-hover:translate-x-0.5"
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Flyout Subcategory Popover (Mega Menu) */}
            {activeCat && activeCat.categories && activeCat.categories.length > 0 && (
              <div
                className="hidden lg:block absolute left-full top-0 ml-1.5 w-72 bg-white border border-gray-200 rounded-md shadow-lg p-4 z-30 animate-in fade-in duration-150"
                onMouseEnter={() => setHoveredCategory(activeCat.id)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
                <div className="text-xs font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center justify-between">
                  <span>{activeCat.name}</span>
                  <Link
                    href={`/laptop?parentCategory=${activeCat.id}`}
                    className="text-[11px] text-red-600 hover:underline font-normal"
                  >
                    Xem tất cả &rarr;
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-1.5 pt-2.5">
                  {activeCat.categories.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/laptop?category=${sub.id}`}
                      className="px-2.5 py-1.5 rounded text-xs text-gray-700 hover:bg-red-50 hover:text-red-600 font-medium transition-colors flex items-center justify-between group"
                    >
                      <span>{sub.name}</span>
                      <ChevronRight className="w-3 h-3 text-gray-300 group-hover:text-red-600 group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Col 2: Main Promo Banner (Width: 9 cols - Expansive Cinema Ratio) */}
          <div className="col-span-12 lg:col-span-9 bg-gray-50/50 border border-gray-200 rounded-md overflow-hidden relative flex items-center justify-center min-h-[340px] shadow-2xs">
            <Link href="/laptop" className="block w-full h-full flex items-center justify-center group p-1.5">
              <img
                src="/images/banners/banner.png"
                alt="Laptop88 - Đại tiệc Laptop"
                className="w-full h-full object-contain rounded-md group-hover:scale-[1.01] transition-transform duration-200"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

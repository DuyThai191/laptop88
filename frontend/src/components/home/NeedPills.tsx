"use client";

import Link from "next/link";
import { ArrowRight, Banknote } from "lucide-react";
import { HOME_CATEGORY_KEYWORDS } from "@/lib/home-config";
import { useCategoriesTree, findSubCategoryByKeywords } from "@/lib/categories";

const NEEDS = [
  {
    title: "Sinh viên – Văn phòng",
    subtitle: "Học tập, làm việc mượt mà",
    image: "/images/banners/sinhvien_vanphong.png",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_OFFICE,
  },
  {
    title: "Gaming",
    subtitle: "Chiến mượt mọi tựa game",
    image: "/images/banners/gaming.png",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_GAMING,
  },
  {
    title: "Đồ họa",
    subtitle: "Thiết kế & dựng video",
    image: "/images/banners/dohoa.png",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_GRAPHICS,
  },
  {
    title: "Mỏng nhẹ",
    subtitle: "Thời thượng, pin trâu",
    image: "/images/banners/mongnhe.png",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_ULTRABOOK,
  },
];

const BUDGET_CHIPS = [
  {
    label: "Dưới 15 triệu",
    href: "/laptop?maxPrice=15000000",
  },
  {
    label: "15 - 25 triệu",
    href: "/laptop?minPrice=15000000&maxPrice=25000000",
  },
  {
    label: "Trên 25 triệu",
    href: "/laptop?minPrice=25000000",
  },
];

export default function NeedPills() {
  const { categories: categoriesTree } = useCategoriesTree();

  return (
    <section className="py-2.5">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
            Chọn nhanh theo nhu cầu &amp; ngân sách
          </h2>
          <Link
            href="/laptop"
            className="text-xs font-semibold text-[#ce181e] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 ô nhu cầu gọn chiều cao */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {NEEDS.map((item) => {
            const matchedCat = findSubCategoryByKeywords(categoriesTree, [
              ...item.categoryKeywords,
            ]);
            const href = matchedCat ? `/laptop?category=${matchedCat.id}` : "/laptop";
            return (
              <Link
                key={item.title}
                href={href}
                className="bg-white border border-gray-200 rounded-lg p-2 sm:p-2.5 hover:border-[#ce181e] hover:shadow-sm group transition-all flex items-center gap-2.5"
              >
                <div className="w-14 h-12 sm:w-16 sm:h-13 rounded-md bg-gray-50 overflow-hidden shrink-0 border border-gray-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold text-gray-900 group-hover:text-[#ce181e] transition-colors block truncate">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-gray-500 line-clamp-1 mt-0.5 block">
                    {item.subtitle}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Hàng chip ngân sách */}
        <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 shrink-0">
            <Banknote className="w-3.5 h-3.5 text-[#ce181e]" />
            <span>Mức giá:</span>
          </span>
          {BUDGET_CHIPS.map((chip) => (
            <Link
              key={chip.label}
              href={chip.href}
              className="shrink-0 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-[#ce181e] text-gray-800 hover:text-white text-xs font-semibold border border-gray-200 hover:border-[#ce181e] transition-colors"
            >
              {chip.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

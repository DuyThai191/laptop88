"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CATEGORIES_TREE } from "@/data/mock-data";

export default function HeroSection() {
  const [hoveredCategory, setHoveredCategory] = useState<number | null>(null);

  const activeCat = CATEGORIES_TREE.find((c) => c.id === hoveredCategory);

  return (
    <section className="pt-3 pb-2">
      <div className="max-w-7xl mx-auto px-4">
        {/* 2-Column Hero Grid: 3 cols for Category Menu + 9 cols for Big Promo Banner */}
        <div className="grid grid-cols-12 gap-3.5 relative">
          {/* Col 1: Vertical Category Menu (Width: 3 cols = 260px) */}
          <div
            className="col-span-12 lg:col-span-3 bg-white border border-gray-200 rounded-md shadow-2xs relative z-20"
            onMouseLeave={() => setHoveredCategory(null)}
          >
            <ul className="divide-y divide-gray-100 text-xs">
              {CATEGORIES_TREE.map((cat) => {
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

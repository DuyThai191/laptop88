"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const PREFERRED_BRANDS = ["Apple", "Dell", "HP", "Asus", "Lenovo", "MSI", "Acer"];

export default function FeaturedBrandsSection() {
  const [brands, setBrands] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/brands", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const dbBrands: string[] = Array.isArray(json?.data) ? json.data : [];
        const dbBrandMap = new Map(
          dbBrands
            .filter((b) => typeof b === "string" && b.trim().length > 0)
            .map((b) => [b.trim().toLowerCase(), b.trim()])
        );

        // Chỉ hiển thị các hãng nổi bật thực sự có sản phẩm ACTIVE trong DB
        const matched = PREFERRED_BRANDS.map((preferred) =>
          dbBrandMap.get(preferred.toLowerCase())
        ).filter((b): b is string => Boolean(b));

        setBrands(matched);
      })
      .catch(() => {
        setBrands([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoaded(true);
        }
      });

    return () => controller.abort();
  }, []);

  if (!loaded || brands.length === 0) {
    return null;
  }

  return (
    <section className="py-2">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
            Thương hiệu nổi bật
          </h2>
          <Link
            href="/laptop"
            className="text-xs font-semibold text-gray-600 hover:text-[#ce181e] transition-colors"
          >
            Xem tất cả &rarr;
          </Link>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory pb-1 no-scrollbar sm:grid sm:grid-cols-4 md:grid-cols-7">
          {brands.map((brand) => (
            <Link
              key={brand}
              href={`/laptop?brand=${encodeURIComponent(brand)}`}
              className="snap-start shrink-0 min-w-[100px] sm:min-w-0 h-11 px-4 rounded-lg border border-gray-200 bg-white hover:border-[#ce181e] hover:bg-red-50/40 hover:text-[#ce181e] text-gray-800 font-bold text-xs sm:text-sm flex items-center justify-center tracking-wide transition-all shadow-2xs"
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

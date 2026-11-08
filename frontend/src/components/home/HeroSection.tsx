import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import { CATEGORIES_TREE } from "@/data/mock-data";

export default function HeroSection() {
  return (
    <section className="pt-3 pb-2">
      <div className="max-w-7xl mx-auto px-4">
        {/* 3-Column Hero Grid */}
        <div className="grid grid-cols-12 gap-3.5">
          {/* Col 1: Vertical Category Menu (Width: 3 cols = 240px) */}
          <div className="col-span-12 lg:col-span-3 bg-white border border-gray-200 rounded-md overflow-hidden">
            <ul className="divide-y divide-gray-100 text-xs">
              {CATEGORIES_TREE.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/laptop?parentCategory=${cat.id}`}
                    className="flex items-center justify-between px-3.5 py-2.5 text-gray-700 hover:text-red-600 hover:bg-red-50/50 group"
                  >
                    <span className="font-medium">{cat.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-600 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: Main Promo Banner (Width: 6 cols) */}
          <div className="col-span-12 lg:col-span-6 bg-white border border-gray-200 rounded-md overflow-hidden relative min-h-[320px] flex flex-col justify-between">
            <Link href="/laptop" className="block w-full h-full relative group">
              <img
                src="/images/banners/hero-banner.svg"
                alt="Back to School - Đại tiệc Laptop tựu trường"
                className="w-full h-full object-cover rounded-md group-hover:opacity-95 transition-opacity"
              />
            </Link>
          </div>

          {/* Col 3: Two Stacked Promo Cards (Width: 3 cols) */}
          <div className="col-span-12 lg:col-span-3 flex flex-col gap-3.5">
            {/* Card 1: Lenovo LOQ */}
            <div className="flex-1 bg-white border border-gray-200 rounded-md p-4 flex flex-col justify-between hover:border-gray-300">
              <div>
                <span className="text-[11px] font-bold text-gray-500 uppercase">Ưu đãi nổi bật</span>
                <h3 className="text-base font-bold text-gray-900 mt-1">Lenovo LOQ</h3>
                <p className="text-xs text-red-600 font-semibold mt-0.5">Giảm tới 6 triệu/máy</p>
              </div>
              <div className="pt-3">
                <Link
                  href="/laptop?brand=Lenovo"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-red-600"
                >
                  <span>Xem chương trình</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Card 2: Build PC */}
            <div className="flex-1 bg-white border border-gray-200 rounded-md p-4 flex flex-col justify-between hover:border-gray-300">
              <div>
                <span className="text-[11px] font-bold text-gray-500 uppercase">Cấu hình tối ưu</span>
                <h3 className="text-base font-bold text-gray-900 mt-1">Build PC</h3>
                <p className="text-xs text-red-600 font-semibold mt-0.5">Chỉ từ 6 triệu</p>
              </div>
              <div className="pt-3">
                <Link
                  href="/build-pc"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-red-600"
                >
                  <span>Xem chương trình</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer Note */}
        <p className="text-[11px] text-gray-400 mt-2 text-center sm:text-left italic">
          Khuyến mại và giá trong bản vẽ lấy từ nội dung đã tham chiếu trên laptop88.vn, không xác nhận còn hiệu lực tại thời điểm hiện tại.
        </p>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NeedsCardsSection() {
  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="mb-3.5">
          <h2 className="text-lg font-bold text-gray-900 tracking-tight">
            Thêm lựa chọn theo nhu cầu
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Đồ họa hay di chuyển – bắt đầu từ nhu cầu của bạn
          </p>
        </div>

        {/* 2 Wide Demand Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Card 1: Laptop đồ họa */}
          <div className="bg-white border border-gray-200 rounded-md p-4 flex gap-4 hover:border-gray-300">
            {/* Thumbnail Placeholder */}
            <div className="w-32 sm:w-40 shrink-0 aspect-[4/3] bg-gray-50 border border-gray-100 rounded-md flex flex-col items-center justify-center text-gray-400">
              <svg className="w-8 h-8 text-gray-300 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
              <span className="text-[10px] font-medium text-gray-500 mt-1">Ảnh nhóm laptop</span>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Laptop đồ họa</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  Dành cho danh sách máy theo phần mềm và yêu cầu đồ họa (Photoshop, Premiere, AutoCAD).
                </p>
                <div className="text-[11px] text-gray-400 mt-1.5 italic">
                  [Sản phẩm phù hợp: GPU rời, màn chuẩn màu 100% sRGB]
                </div>
              </div>

              <div className="pt-3">
                <Link
                  href="/laptop?category=104"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-md"
                >
                  <span>Xem danh mục</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Laptop mỏng nhẹ */}
          <div className="bg-white border border-gray-200 rounded-md p-4 flex gap-4 hover:border-gray-300">
            {/* Thumbnail Placeholder */}
            <div className="w-32 sm:w-40 shrink-0 aspect-[4/3] bg-gray-50 border border-gray-100 rounded-md flex flex-col items-center justify-center text-gray-400">
              <svg className="w-8 h-8 text-gray-300 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
              <span className="text-[10px] font-medium text-gray-500 mt-1">Ảnh nhóm laptop</span>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Laptop mỏng nhẹ</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  Dành cho danh sách máy theo trọng lượng và kích thước, tối ưu di chuyển thường xuyên.
                </p>
                <div className="text-[11px] text-gray-400 mt-1.5 italic">
                  [Sản phẩm phù hợp: Trọng lượng dưới 1.4kg, pin trâu]
                </div>
              </div>

              <div className="pt-3">
                <Link
                  href="/laptop?category=105"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-md"
                >
                  <span>Xem danh mục</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

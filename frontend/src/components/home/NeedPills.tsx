import Link from "next/link";
import { ArrowRight } from "lucide-react";

const NEEDS = [
  {
    title: "Sinh viên – văn phòng",
    subtitle: "Học tập, làm việc mượt mà",
    image: "/images/banners/sinhvien_vanphong.png",
    href: "/laptop?category=103",
  },
  {
    title: "Gaming",
    subtitle: "Chiến mượt mọi tựa game",
    image: "/images/banners/gaming.png",
    href: "/laptop?category=102",
  },
  {
    title: "Đồ họa",
    subtitle: "Thiết kế & dựng video chuyên nghiệp",
    image: "/images/banners/dohoa.png",
    href: "/laptop?category=104",
  },
  {
    title: "Mỏng nhẹ",
    subtitle: "Thời thượng, pin trâu, di động",
    image: "/images/banners/mongnhe.png",
    href: "/laptop?category=105",
  },
];

export default function NeedPills() {
  return (
    <section className="py-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-base font-bold text-gray-900 tracking-tight">
              Bạn cần laptop cho việc gì?
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Chọn nhanh theo phân khúc nhu cầu sử dụng thực tế của bạn
            </p>
          </div>
          <Link
            href="/laptop"
            className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 group"
          >
            <span>Xem tất cả laptop</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {NEEDS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="bg-white border border-gray-200 rounded-md overflow-hidden hover:border-red-500 hover:shadow-md group transition-all flex flex-col"
            >
              {/* Banner Image */}
              <div className="w-full aspect-[4/3] bg-gray-50 overflow-hidden relative">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              {/* Title & Action */}
              <div className="p-3 flex items-center justify-between border-t border-gray-100 bg-white">
                <div>
                  <span className="text-xs font-bold text-gray-900 group-hover:text-red-600 transition-colors block">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-gray-500 line-clamp-1 mt-0.5">
                    {item.subtitle}
                  </span>
                </div>
                <div className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-red-50 group-hover:text-red-600 shrink-0 ml-2 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

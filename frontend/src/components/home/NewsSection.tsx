import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ADVICE_ARTICLES } from "@/data/mock-data";

export default function NewsSection() {
  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-3.5 gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Tin tức & góc tư vấn
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Cập nhật tin công nghệ và cẩm nang lựa chọn laptop phù hợp
            </p>
          </div>
          <Link
            href="/tin-tuc"
            className="text-xs font-semibold text-gray-700 hover:text-red-600 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3 Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {ADVICE_ARTICLES.map((article) => (
            <article
              key={article.id}
              className="bg-white border border-gray-200 rounded-md p-3.5 flex flex-col justify-between hover:border-gray-300"
            >
              <div>
                {/* Image Placeholder */}
                <div className="w-full aspect-[16/9] bg-gray-50 border border-gray-100 rounded-md mb-3 flex flex-col items-center justify-center text-gray-400">
                  <svg className="w-8 h-8 text-gray-300 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  <span className="text-[10px] font-medium text-gray-500 mt-1">
                    Ảnh bài viết
                  </span>
                </div>

                <div className="text-[10px] font-bold text-red-600 tracking-wider uppercase mb-1">
                  {article.category}
                </div>

                <h3 className="text-xs font-bold text-gray-900 hover:text-red-600 line-clamp-2 mb-2 leading-snug">
                  <Link href={`/tin-tuc/${article.slug}`}>{article.title}</Link>
                </h3>

                <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                  {article.summary}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <Link
                  href={`/tin-tuc/${article.slug}`}
                  className="font-semibold text-gray-800 hover:text-red-600 inline-flex items-center gap-1"
                >
                  <span>Đọc thêm</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
                <span className="text-[10px] text-gray-400">
                  {article.publishedAt}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

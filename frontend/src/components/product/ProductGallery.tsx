"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";

interface ProductGalleryProps {
  images?: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  // Lọc danh sách ảnh hợp lệ
  const validImages = (images && images.length > 0)
    ? images.filter((img) => img && img.trim().length > 0)
    : ["/images/products/dell-15.svg"];

  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? validImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === validImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="flex flex-col gap-3.5 select-none">
      {/* Khung ảnh chính lớn */}
      <div className="w-full aspect-[4/3] bg-white border border-gray-200 rounded-lg flex items-center justify-center relative overflow-hidden group shadow-2xs">
        {validImages[activeIndex] ? (
          <img
            src={validImages[activeIndex]}
            alt={`${productName} - Ảnh ${activeIndex + 1}`}
            className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400 p-8">
            <ImageIcon className="w-16 h-16 stroke-1 text-gray-300" />
            <span className="text-xs font-medium text-gray-500 mt-2">Chưa có ảnh</span>
          </div>
        )}

        {/* Nút mũi tên chuyển ảnh Trái / Phải (Hiện khi có từ 2 ảnh trở lên) */}
        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md border border-gray-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
              title="Ảnh trước"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md border border-gray-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
              title="Ảnh tiếp theo"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </>
        )}

        {/* Badge đếm số thứ tự ảnh */}
        {validImages.length > 1 && (
          <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-black/60 text-white text-[11px] font-medium rounded-full backdrop-blur-xs">
            {activeIndex + 1} / {validImages.length}
          </div>
        )}
      </div>

      {/* Hàng ảnh thu nhỏ (Thumbnails) bên dưới */}
      {validImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {validImages.map((img, index) => {
            const isActive = activeIndex === index;
            return (
              <button
                key={index}
                type="button"
                suppressHydrationWarning
                onClick={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`w-18 h-18 sm:w-20 sm:h-20 shrink-0 bg-white border-2 rounded-md overflow-hidden p-1 transition-all cursor-pointer flex items-center justify-center ${
                  isActive
                    ? "border-amber-500 shadow-xs ring-2 ring-amber-200"
                    : "border-gray-200 opacity-70 hover:opacity-100 hover:border-gray-300"
                }`}
                title={`Xem góc ảnh ${index + 1}`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

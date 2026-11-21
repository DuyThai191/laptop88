"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  RefreshCw,
  Headphones,
} from "lucide-react";
import { HOME_CATEGORY_KEYWORDS } from "@/lib/home-config";
import { useCategoriesTree, findSubCategoryByKeywords } from "@/lib/categories";

type HeroSlide =
  | {
      type: "image";
      src: string;
      alt: string;
      href: string;
    }
  | {
      type: "promo";
      badge: string;
      title: string;
      subtitle: string;
      priceText: string;
      ctaText: string;
      gradient: string;
      productImage: string;
      productAlt: string;
      href: string;
    };

const HERO_SLIDES: HeroSlide[] = [
  {
    type: "image",
    src: "/images/banners/banner.png",
    alt: "Laptop88 - Đại tiệc Laptop chính hãng",
    href: "/laptop",
  },
  {
    type: "promo",
    badge: "GAMING HIỆU NĂNG CAO",
    title: "Laptop Gaming 2026",
    subtitle: "RTX 4050 / 4060 · Tản nhiệt kép · Màn hình 144Hz mượt mà",
    priceText: "Chỉ từ 20.990.000đ",
    ctaText: "Khám phá ngay",
    gradient: "from-slate-950 via-indigo-950 to-red-950",
    productImage: "/images/products/acer-nitro-v-15.png",
    productAlt: "Laptop Gaming Acer Nitro V 15",
    href: "/laptop",
  },
  {
    type: "promo",
    badge: "APPLE SILICON CHÍNH HÃNG",
    title: "MacBook Chính Hãng",
    subtitle: "Chip M2 / M3 / M4 · Màn hình Liquid Retina · Pin siêu bền",
    priceText: "Giá từ 18.290.000đ",
    ctaText: "Xem bộ sưu tập",
    gradient: "from-zinc-950 via-neutral-900 to-stone-800",
    productImage: "/images/products/macneo2026.png",
    productAlt: "MacBook chính hãng tại Laptop88",
    href: "/laptop?brand=Apple",
  },
];

const SIDE_BANNERS = [
  {
    badge: "BÁN CHẠY",
    title: "Học tập – Văn phòng",
    subtitle: "Mỏng nhẹ, bền bỉ · Từ 13,4 triệu",
    gradient: "from-amber-600 via-orange-600 to-red-600",
    productImage: "/images/products/hp240rg10.png",
    productAlt: "Laptop Học tập Văn phòng HP",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_OFFICE,
  },
  {
    badge: "CHUẨN MÀU 100% sRGB",
    title: "Đồ họa – Kỹ thuật",
    subtitle: "Workstation RTX · Render mượt mà",
    gradient: "from-sky-900 via-blue-900 to-indigo-950",
    productImage: "/images/products/dell15dc15255.png",
    productAlt: "Laptop Đồ họa Kỹ thuật Dell",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_GRAPHICS,
  },
];

const COMMITMENTS = [
  {
    icon: BadgeCheck,
    text: "Hàng chính hãng 100%",
    href: "/laptop",
  },
  {
    icon: ShieldCheck,
    text: "Bảo hành & Tra cứu dễ dàng",
    href: "/tra-cuu-bao-hanh",
  },
  {
    icon: RefreshCw,
    text: "Chính sách đổi trả minh bạch",
    href: "/chinh-sach/doi-tra",
  },
  {
    icon: Headphones,
    text: "Tư vấn miễn phí 024.7106.9999",
    href: "tel:02471069999",
    isExternalTel: true,
  },
];

export default function HeroSection() {
  const { categories: categoriesTree } = useCategoriesTree();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const gamingCat = findSubCategoryByKeywords(categoriesTree, [...HOME_CATEGORY_KEYWORDS.LAPTOP_GAMING]);
  const macbookCat = findSubCategoryByKeywords(categoriesTree, [...HOME_CATEGORY_KEYWORDS.MACBOOK]);

  const resolvedSlides: HeroSlide[] = HERO_SLIDES.map((slide, idx) => {
    if (idx === 1 && gamingCat) {
      return { ...slide, href: `/laptop?category=${gamingCat.id}` };
    }
    if (idx === 2 && macbookCat) {
      return { ...slide, href: `/laptop?category=${macbookCat.id}` };
    }
    return slide;
  });

  const totalSlides = resolvedSlides.length;

  const goNext = () => setActiveIdx((prev) => (prev + 1) % totalSlides);
  const goPrev = () => setActiveIdx((prev) => (prev - 1 + totalSlides) % totalSlides);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const deltaX = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(deltaX) > 40) {
        if (deltaX < 0) goNext();
        else goPrev();
      }
      touchStartX.current = null;
    }
    setIsPaused(false);
  };

  return (
    <section className="pt-3 pb-2">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        {/* Hero Grid: Left Carousel (8 cols on lg) + Right 2 Stacked Promo Cards (4 cols on lg) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Carousel chính */}
          <div
            className="lg:col-span-8 relative rounded-lg overflow-hidden border border-gray-200 bg-gray-950 shadow-2xs group h-[200px] sm:h-[270px] lg:h-[320px] select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="flex h-full transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${activeIdx * 100}%)` }}
            >
              {resolvedSlides.map((slide, idx) =>
                slide.type === "image" ? (
                  <Link
                    key={idx}
                    href={slide.href}
                    className="w-full h-full shrink-0 block relative bg-gray-950"
                  >
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </Link>
                ) : (
                  <Link
                    key={idx}
                    href={slide.href}
                    className={`w-full h-full shrink-0 relative overflow-hidden bg-gradient-to-r ${slide.gradient} text-white flex items-center justify-between gap-3 px-11 sm:px-14 py-4 sm:py-6`}
                  >
                    {/* Vòng sáng trang trí nhẹ */}
                    <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
                    <div className="absolute -left-10 -bottom-14 w-44 h-44 rounded-full bg-red-500/10 pointer-events-none" />

                    {/* Nội dung chữ bên trái */}
                    <div className="relative z-10 flex-1 min-w-0">
                      <span className="inline-block text-[9px] sm:text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-white/15 text-amber-300 border border-white/15 mb-1.5 sm:mb-2">
                        {slide.badge}
                      </span>
                      <h2 className="text-lg sm:text-2xl lg:text-3xl font-black tracking-tight leading-tight text-white truncate">
                        {slide.title}
                      </h2>
                      <p className="hidden sm:block text-xs lg:text-sm text-white/80 mt-1.5 line-clamp-2 max-w-md leading-relaxed">
                        {slide.subtitle}
                      </p>
                      <div className="mt-2 sm:mt-3.5 flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="text-xs sm:text-sm lg:text-base font-extrabold text-amber-400">
                          {slide.priceText}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-md bg-[#ce181e] hover:bg-[#b01318] text-white text-[10px] sm:text-xs font-bold shadow-sm transition-colors">
                          <span>{slide.ctaText}</span>
                          <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Ảnh sản phẩm bên phải (object-contain, nằm gọn trong khung) */}
                    <div className="relative z-10 w-28 sm:w-48 lg:w-60 h-full flex items-center justify-center shrink-0 py-1">
                      <img
                        src={slide.productImage}
                        alt={slide.productAlt}
                        className="max-w-full max-h-full object-contain drop-shadow-xl"
                      />
                    </div>
                  </Link>
                )
              )}
            </div>

            {/* Nút Trước / Sau */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Slide trước"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer z-20"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Slide tiếp theo"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer z-20"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Chấm điều hướng */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Chuyển tới slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    activeIdx === idx
                      ? "w-6 bg-[#ce181e]"
                      : "w-2 bg-white/70 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 2 Banner nhỏ xếp dọc dựng bằng HTML/Tailwind (chỉ hiện từ màn hình lg trở lên) */}
          <div className="hidden lg:flex lg:col-span-4 flex-col gap-3 h-[320px]">
            {SIDE_BANNERS.map((banner) => {
              const matchedCat = findSubCategoryByKeywords(categoriesTree, [
                ...banner.categoryKeywords,
              ]);
              const href = matchedCat ? `/laptop?category=${matchedCat.id}` : "/laptop";
              return (
              <Link
                key={banner.title}
                href={href}
                className={`flex-1 rounded-lg overflow-hidden border border-gray-200 bg-gradient-to-r ${banner.gradient} text-white shadow-2xs group relative flex items-center justify-between gap-2 px-4 py-3`}
              >
                <div className="absolute -right-6 -bottom-8 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />

                <div className="relative z-10 min-w-0 flex-1">
                  <span className="inline-block text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-white/20 text-white mb-1">
                    {banner.badge}
                  </span>
                  <h3 className="text-sm xl:text-base font-extrabold leading-tight text-white truncate">
                    {banner.title}
                  </h3>
                  <p className="text-[11px] text-white/85 mt-0.5 line-clamp-1">
                    {banner.subtitle}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 mt-1.5 group-hover:translate-x-0.5 transition-transform">
                    <span>Xem ngay</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>

                <div className="relative z-10 w-24 xl:w-28 h-full flex items-center justify-center shrink-0">
                  <img
                    src={banner.productImage}
                    alt={banner.productAlt}
                    className="max-w-full max-h-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
              </Link>
              );
            })}
          </div>
        </div>

        {/* Dải 4 cam kết một hàng ngay dưới Hero */}
        <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {COMMITMENTS.map((item) => {
            const Icon = item.icon;
            const inner = (
              <div className="bg-white border border-gray-200 hover:border-red-300 rounded-lg px-3 py-2.5 flex items-center gap-2.5 transition-colors shadow-2xs h-full">
                <div className="w-8 h-8 rounded-full bg-red-50 text-[#ce181e] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-gray-800 leading-snug line-clamp-1">
                  {item.text}
                </span>
              </div>
            );

            return item.isExternalTel ? (
              <a key={item.text} href={item.href} className="block">
                {inner}
              </a>
            ) : (
              <Link key={item.text} href={item.href} className="block">
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

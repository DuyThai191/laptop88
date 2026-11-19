import HeroSection from "@/components/home/HeroSection";
import NeedPills from "@/components/home/NeedPills";
import FeaturedBrandsSection from "@/components/home/FeaturedBrandsSection";
import HotProductsSection from "@/components/home/HotProductsSection";
import LaptopByNeedSection from "@/components/home/LaptopByNeedSection";
import ProductCategoryBlock from "@/components/home/ProductCategoryBlock";
import { HOME_CATEGORY_IDS, MIN_ACCESSORIES_COUNT } from "@/lib/home-config";

export default function HomePage() {
  return (
    <div className="space-y-4 pb-12">
      {/* 1. Hero Carousel + 2 Banner phụ + Dải 4 cam kết */}
      <HeroSection />

      {/* 2. Chọn nhanh theo nhu cầu & chip ngân sách */}
      <NeedPills />

      {/* 3. Hãng nổi bật (lọc theo dữ liệu có thực trong DB) */}
      <FeaturedBrandsSection />

      {/* 4. Sản phẩm hot (giữ nguyên nguồn dữ liệu API từng tab) */}
      <HotProductsSection />

      {/* 5. Laptop theo nhu cầu (1 khối gộp 5 tab, lưới 2 hàng = 8 sản phẩm) */}
      <LaptopByNeedSection />

      {/* 6. Phụ kiện máy tính (chỉ hiển thị khi có >= 4 sản phẩm) */}
      <ProductCategoryBlock
        id="accessories"
        title="Phụ kiện máy tính"
        bannerTitle="Phụ kiện máy tính"
        bannerSubtitle="CHUỘT KHÔNG DÂY – BÀN PHÍM CƠ – TAI NGHE CHÍNH HÃNG GIÁ TỐT NHẤT"
        bannerPriceTag="Chỉ từ 69K"
        bannerImage="/images/banners/bannerphukien.png"
        bannerGradient="from-emerald-950 via-teal-900 to-slate-900"
        brands={["Tất cả", "HP", "Logitech", "Razer", "DareU", "Akko"]}
        categoryFilter={`parentCategory=${HOME_CATEGORY_IDS.PARENT_ACCESSORIES}`}
        seeAllUrl={`/laptop?parentCategory=${HOME_CATEGORY_IDS.PARENT_ACCESSORIES}`}
        minItemsToRender={MIN_ACCESSORIES_COUNT}
      />
    </div>
  );
}

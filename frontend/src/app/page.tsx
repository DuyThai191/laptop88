import HeroSection from "@/components/home/HeroSection";
import NeedPills from "@/components/home/NeedPills";
import HotProductsSection from "@/components/home/HotProductsSection";
import StudentOfficeSection from "@/components/home/StudentOfficeSection";
import NeedsCardsSection from "@/components/home/NeedsCardsSection";
import AccessoriesSection from "@/components/home/AccessoriesSection";
import BenefitsSection from "@/components/home/BenefitsSection";
import NewsSection from "@/components/home/NewsSection";
import StoresSection from "@/components/home/StoresSection";

export default function HomePage() {
  return (
    <div className="space-y-2 pb-8">
      {/* 1. Hero Grid: Category Menu + Banner + 2 Promo Cards */}
      <HeroSection />

      {/* 2. Quick Needs: Sinh viên - văn phòng, Gaming, Đồ họa, Mỏng nhẹ */}
      <NeedPills />

      {/* 3. Sản phẩm hot (Tabs + 4 Product Cards) */}
      <HotProductsSection />

      {/* 4. Laptop sinh viên - văn phòng (Budget Tabs + 4 Product Cards) */}
      <StudentOfficeSection />

      {/* 5. Thêm lựa chọn theo nhu cầu (Laptop đồ họa & Laptop mỏng nhẹ) */}
      <NeedsCardsSection />

      {/* 6. PC & phụ kiện máy tính (PC88, Chuột S88, Honeywell, Camera Ezviz) */}
      <AccessoriesSection />

      {/* 7. Laptop88 đồng hành cùng bạn (Bảo hành, Sửa chữa, Tư vấn) */}
      <BenefitsSection />

      {/* 8. Tin tức & góc tư vấn (3 bài viết cẩm nang) */}
      <NewsSection />

      {/* 9. Ghé Laptop88 tại Hà Nội (4 cơ sở chính) */}
      <StoresSection />
    </div>
  );
}

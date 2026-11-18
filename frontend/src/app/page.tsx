import HeroSection from "@/components/home/HeroSection";
import NeedPills from "@/components/home/NeedPills";
import HotProductsSection from "@/components/home/HotProductsSection";
import ProductCategoryBlock from "@/components/home/ProductCategoryBlock";
import BenefitsSection from "@/components/home/BenefitsSection";
import NewsSection from "@/components/home/NewsSection";

export default function HomePage() {
  return (
    <div className="space-y-4 pb-12">
      {/* 1. Hero Grid: Category Menu + Banner */}
      <HeroSection />

      {/* 2. Quick Needs: Sinh viên - văn phòng, Gaming, Đồ họa, Mỏng nhẹ */}
      <NeedPills />

      {/* 3. Sản phẩm hot (Tabs + 4 Product Cards) */}
      <HotProductsSection />

      {/* 4. Khối 1: Macbook chính hãng */}
      <ProductCategoryBlock
        id="macbook"
        title="Macbook Chính Hãng"
        bannerTitle="Macbook chính hãng"
        bannerSubtitle="Đẳng cấp - Thời thượng - Hiệu năng vượt trội từ Apple Silicon"
        bannerPriceTag="Giá chỉ từ 18 TRIỆU"
        bannerImage="/images/banners/bannermacbook.png"
        bannerGradient="from-zinc-950 via-neutral-900 to-stone-900"
        brands={["Tất cả", "Apple", "Macbook Air", "Macbook Pro"]}
        categoryFilter="brand=Apple"
        seeAllUrl="/laptop?brand=Apple"
      />

      {/* 5. Khối 2: Laptop Học tập - Văn phòng */}
      <ProductCategoryBlock
        id="office"
        title="Học tập - Văn phòng"
        bannerTitle="Học tập – Văn phòng"
        bannerSubtitle="BỀN BỈ – DI ĐỘNG – ỔN ĐỊNH CHO CÔNG VIỆC VÀ HỌC TẬP"
        bannerPriceTag="Giá chỉ từ 9 TRIỆU"
        bannerImage="/images/banners/bannerhoctap-vanphong.png"
        bannerGradient="from-amber-600 via-orange-500 to-amber-700"
        brands={["Tất cả", "Dell", "HP", "Asus", "Lenovo", "Acer"]}
        categoryFilter="category=103"
        seeAllUrl="/laptop?category=103"
      />

      {/* 6. Khối 3: Laptop Gaming */}
      <ProductCategoryBlock
        id="gaming"
        title="Laptop Gaming"
        bannerTitle="Laptop Gaming"
        bannerSubtitle="CHIẾN GAME KHỎE – TẢN CỰC MÁT – CẤU HÌNH ĐỈNH CAO"
        bannerPriceTag="Giá từ 25 TRIỆU"
        bannerImage="/images/banners/bannergaming.png"
        bannerGradient="from-purple-950 via-indigo-950 to-red-950"
        brands={["Tất cả", "Lenovo", "Acer", "Asus", "MSI", "Dell"]}
        categoryFilter="category=102"
        seeAllUrl="/laptop?category=102"
      />

      {/* 7. Khối 4: Laptop Đồ họa & Mỏng nhẹ */}
      <ProductCategoryBlock
        id="creators"
        title="Laptop Đồ họa & Kỹ thuật"
        bannerTitle="Đồ họa – Mỏng nhẹ"
        bannerSubtitle="MÀN HÌNH CHUẨN MÀU 100% sRGB – DI CHUYỂN TIỆN LỢI"
        bannerPriceTag="Chuẩn màu sắc nét"
        bannerImage="/images/banners/bannerdohoa.png"
        bannerGradient="from-sky-950 via-blue-900 to-indigo-950"
        brands={["Tất cả", "Asus", "Dell", "Lenovo", "HP"]}
        categoryFilter="category=104"
        seeAllUrl="/laptop?category=104"
      />

      {/* 8. Khối 5: Phụ kiện & Thiết bị ngoại vi (Chuột, Bàn phím cơ, Tai nghe...) */}
      <ProductCategoryBlock
        id="accessories"
        title="Phụ kiện máy tính"
        bannerTitle="Phụ kiện máy tính"
        bannerSubtitle="CHUỘT KHÔNG DÂY – BÀN PHÍM CƠ – TAI NGHE CHÍNH HÃNG GIÁ TỐT NHẤT"
        bannerPriceTag="Chỉ từ 69K"
        bannerImage="/images/banners/bannerphukien.png"
        bannerGradient="from-emerald-950 via-teal-900 to-slate-900"
        brands={["Tất cả", "HP", "Logitech", "Razer", "DareU", "Akko"]}
        categoryFilter="parentCategory=6"
        seeAllUrl="/laptop?parentCategory=6"
      />

      {/* 9. Laptop88 đồng hành cùng bạn (Bảo hành, Sửa chữa, Tư vấn) */}
      <BenefitsSection />

      {/* 10. Tin tức & góc tư vấn */}
      <NewsSection />
    </div>
  );
}

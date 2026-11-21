/**
 * Cấu hình tập trung cho trang chủ (không viết cứng ID danh mục; tra cứu động từ /api/categories).
 */
export const HOME_CATEGORY_KEYWORDS = {
  PARENT_LAPTOP: ["may tinh xach tay", "laptop"],
  PARENT_ACCESSORIES: ["phu kien may tinh"],
  LAPTOP_GAMING: ["laptop gaming", "gaming"],
  LAPTOP_OFFICE: ["laptop van phong", "van phong"],
  LAPTOP_GRAPHICS: ["laptop do hoa", "do hoa"],
  LAPTOP_ULTRABOOK: ["laptop mong nhe", "mong nhe"],
  MACBOOK: ["macbook"],
} as const;

export const HOT_PRODUCTS_LIMIT = 4;
export const LAPTOP_NEED_LIMIT = 8;
export const MIN_ACCESSORIES_COUNT = 4;

export interface LaptopNeedTabConfig {
  id: string;
  label: string;
  categoryKeywords: readonly string[];
  fallbackQuery?: string;
}

export const LAPTOP_NEED_TABS: LaptopNeedTabConfig[] = [
  {
    id: "van-phong",
    label: "Văn phòng",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_OFFICE,
  },
  {
    id: "gaming",
    label: "Gaming",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_GAMING,
  },
  {
    id: "do-hoa",
    label: "Đồ họa",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_GRAPHICS,
  },
  {
    id: "mong-nhe",
    label: "Mỏng nhẹ",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.LAPTOP_ULTRABOOK,
  },
  {
    id: "macbook",
    label: "Macbook",
    categoryKeywords: HOME_CATEGORY_KEYWORDS.MACBOOK,
    fallbackQuery: "brand=Apple",
  },
];

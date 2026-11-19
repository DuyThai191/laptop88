/**
 * Cấu hình tập trung các ID danh mục và hằng số hiển thị cho trang chủ.
 */
export const HOME_CATEGORY_IDS = {
  PARENT_LAPTOP: 1,       // Máy tính xách tay
  PARENT_ACCESSORIES: 6,  // Phụ kiện máy tính
  LAPTOP_GAMING: 102,     // Laptop Gaming
  LAPTOP_OFFICE: 103,     // Laptop Văn phòng
  LAPTOP_GRAPHICS: 104,   // Laptop Đồ họa
  LAPTOP_ULTRABOOK: 105,  // Laptop Mỏng nhẹ
} as const;

export const HOT_PRODUCTS_LIMIT = 4;
export const LAPTOP_NEED_LIMIT = 8;
export const MIN_ACCESSORIES_COUNT = 4;

export interface LaptopNeedTabConfig {
  id: string;
  label: string;
  query: string;
  seeAllUrl: string;
}

export const LAPTOP_NEED_TABS: LaptopNeedTabConfig[] = [
  {
    id: "van-phong",
    label: "Văn phòng",
    query: `category=${HOME_CATEGORY_IDS.LAPTOP_OFFICE}`,
    seeAllUrl: `/laptop?category=${HOME_CATEGORY_IDS.LAPTOP_OFFICE}`,
  },
  {
    id: "gaming",
    label: "Gaming",
    query: `category=${HOME_CATEGORY_IDS.LAPTOP_GAMING}`,
    seeAllUrl: `/laptop?category=${HOME_CATEGORY_IDS.LAPTOP_GAMING}`,
  },
  {
    id: "do-hoa",
    label: "Đồ họa",
    query: `category=${HOME_CATEGORY_IDS.LAPTOP_GRAPHICS}`,
    seeAllUrl: `/laptop?category=${HOME_CATEGORY_IDS.LAPTOP_GRAPHICS}`,
  },
  {
    id: "mong-nhe",
    label: "Mỏng nhẹ",
    query: `category=${HOME_CATEGORY_IDS.LAPTOP_ULTRABOOK}`,
    seeAllUrl: `/laptop?category=${HOME_CATEGORY_IDS.LAPTOP_ULTRABOOK}`,
  },
  {
    id: "macbook",
    label: "Macbook",
    query: "brand=Apple",
    seeAllUrl: "/laptop?brand=Apple",
  },
];

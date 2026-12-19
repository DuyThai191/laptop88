export interface ProductSpec {
  id?: number;
  name: string;
  value: string;
  valueNumber?: number;
}

export interface ProductColor {
  id: number;
  name: string;
  stock: number;
}

export interface ProductImage {
  id: number;
  url: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  originalPrice: number;
  price: number;
  stock: number;
  description?: string;
  brand: string;
  categoryId: number;
  categoryName?: string;
  compareGroup?: string;
  compareGroupLabel?: string;
  status: "ACTIVE" | "HIDDEN";
  images: string[];
  colors?: string[];
  colorVariants?: ProductColor[];
  promotionName?: string;
  promotionDiscount?: number;
  promotionalPrice?: number;
  specs: {
    cpu?: string;
    ram?: string;
    storage?: string;
    screen?: string;
    gpu?: string;
    [key: string]: string | undefined;
  };
  tags?: string[];
}

export interface Category {
  id: number;
  name: string;
  slug?: string;
  parentCategoryId?: number;
}

export interface ParentCategory {
  id: number;
  name: string;
  categories: Category[];
}

export interface StoreLocation {
  id: number;
  name: string;
  address: string;
  phone: string;
  hours: string;
  mapUrl?: string;
}

export interface Article {
  id: number;
  title: string;
  category: string;
  summary: string;
  slug: string;
  publishedAt: string;
  readTime: string;
}

export interface OrderItemDTO {
  productId: number;
  productName: string;
  productSlug?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  colorId?: number;
  colorName?: string;
  imageUrl?: string;
}

export interface OrderDTO {
  id: number;
  code: string;
  hoTen: string;
  soDT: string;
  diaChi: string;
  note?: string;
  orderDate: string;
  totalAmount: number;
  status:
    | "Chờ thanh toán"
    | "Chờ xác nhận"
    | "Đã thanh toán"
    | "Đã xác nhận"
    | "Đang giao"
    | "Hoàn tất"
    | "Đã hủy";
  paymentMethod?: string;
  paymentStatus?: string;
  latestPaymentStatus?: string;
  items?: OrderItemDTO[];
}

export interface CompareSlotItem {
  id: number;
  name: string;
  slug: string;
  imageUrl?: string;
  price: number;
  originalPrice?: number;
  brand?: string;
  categoryId?: number;
  categoryName?: string;
  compareGroup?: string;
  compareGroupLabel?: string;
}

export interface CompareSuggestion {
  id: number;
  name: string;
  slug: string;
  originalPrice: number;
  price: number;
  imageUrl?: string | null;
  brand?: string;
  categoryId?: number;
  categoryName?: string;
  compareGroup: string;
  compareGroupLabel: string;
}

export interface CompareProductDetail {
  id: number;
  name: string;
  slug: string;
  brand?: string;
  originalPrice: number;
  price: number;
  basePrice: number;
  promotionName?: string | null;
  promotionDiscount?: number | null;
  stock: number;
  status: string;
  description?: string | null;
  imageUrl?: string | null;
  images?: string[];
  categoryId?: number;
  categoryName?: string;
  compareGroup: string;
  compareGroupLabel: string;
}

export interface CompareSpecRow {
  name: string;
  values: (string | null)[];
}

export interface ProductCompareResponse {
  compareGroup: string;
  compareGroupLabel: string;
  products: CompareProductDetail[];
  specRows: CompareSpecRow[];
}


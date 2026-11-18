export interface ProductSpec {
  id?: number;
  name: string;
  value: string;
  valueNumber?: number;
}

export interface ProductColor {
  id: number;
  name: string;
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
  status: "ACTIVE" | "HIDDEN";
  images: string[];
  colors?: string[];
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
  colorName?: string;
  imageUrl?: string;
}

export interface OrderDTO {
  id: number;
  code: string;
  customerInfo: string;
  note?: string;
  orderDate: string;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
  paymentMethod?: string;
  paymentStatus?: string;
  items?: OrderItemDTO[];
}


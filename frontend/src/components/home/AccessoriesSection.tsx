import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface AccessoryItem {
  id: number;
  name: string;
  slug: string;
  specs: string;
  price: number;
  imageUrl: string;
  type: string;
}

const ACCESSORIES_PRODUCTS: AccessoryItem[] = [
  {
    id: 201,
    name: "PC88 Intel VP2/VP3",
    slug: "pc88-intel-vp2-vp3",
    specs: "i3-9100 - RAM 8GB - SSD 240GB",
    price: 8969000,
    imageUrl: "/images/products/pc88.svg",
    type: "Bộ máy PC",
  },
  {
    id: 202,
    name: "Chuột S88 Office M1",
    slug: "chuot-s88-office-m1",
    specs: "Phụ kiện máy tính văn phòng",
    price: 55000,
    imageUrl: "/images/products/chuot-s88.svg",
    type: "Phụ kiện",
  },
  {
    id: 203,
    name: "Honeywell Moxie V50",
    slug: "honeywell-moxie-v50",
    specs: "Thông tin chi tiết: chính hãng",
    price: 99000,
    imageUrl: "/images/products/honeywell-moxie.svg",
    type: "Phụ kiện",
  },
  {
    id: 204,
    name: "Camera Ezviz C6N Pro",
    slug: "camera-ezviz-c6n-pro",
    specs: "Độ phân giải 3MP 2K siêu nét",
    price: 429000,
    imageUrl: "/images/products/camera-ezviz.svg",
    type: "Camera",
  },
];

export default function AccessoriesSection() {
  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-3.5 gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              PC & phụ kiện máy tính
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Hoàn thiện góc học tập và làm việc
            </p>
          </div>
          <Link
            href="/phu-kien"
            className="text-xs font-semibold text-gray-700 hover:text-red-600 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ACCESSORIES_PRODUCTS.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-md p-3.5 flex flex-col justify-between hover:border-red-400 group"
            >
              <div>
                {/* Product Image */}
                <div className="w-full aspect-[4/3] bg-gray-50 border border-gray-100 rounded-md mb-3 flex items-center justify-center overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-200"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <svg className="w-10 h-10 text-gray-300 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                        <circle cx="9" cy="9" r="2" />
                        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                      </svg>
                      <span className="text-[10px] font-medium text-gray-500 mt-1">
                        Ảnh {item.type.toLowerCase()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-xs font-bold text-gray-900 group-hover:text-red-600 line-clamp-1 mb-1">
                  {item.name}
                </h3>

                {/* Specs */}
                <p className="text-[11px] text-gray-500 mb-3 line-clamp-1">
                  {item.specs}
                </p>
              </div>

              <div>
                {/* Price */}
                <div className="text-sm font-black text-red-600 mb-2">
                  {formatPrice(item.price)}
                </div>

                {/* Bottom Action */}
                <div className="pt-2 border-t border-gray-100">
                  <Link
                    href={`/phu-kien/${item.slug}`}
                    className="text-xs font-semibold text-gray-800 hover:text-red-600 inline-flex items-center gap-1"
                  >
                    <span>Xem chi tiết</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

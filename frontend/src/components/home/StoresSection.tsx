import Link from "next/link";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { STORE_LOCATIONS } from "@/data/mock-data";

export default function StoresSection() {
  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-3.5 gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Ghé Laptop88 tại Hà Nội
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Hệ thống cửa hàng trải nghiệm máy thật, tư vấn trực tiếp và bảo hành chu đáo
            </p>
          </div>
          <div className="text-xs text-gray-700 font-medium">
            Hotline: <a href="tel:02471069999" className="font-bold text-red-600 hover:underline">024.7106.9999</a>
          </div>
        </div>

        {/* 4 Location Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {STORE_LOCATIONS.map((store) => (
            <div
              key={store.id}
              className="bg-white border border-gray-200 rounded-md p-3.5 flex flex-col justify-between hover:border-gray-300"
            >
              <div>
                <div className="flex items-center gap-1.5 text-gray-900 font-bold text-xs mb-1">
                  <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span>{store.name}: {store.address.split(",")[0]}</span>
                </div>
                <p className="text-[11px] text-gray-500 mb-2 pl-5">
                  {store.address}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-gray-700 font-medium pl-5 mb-3">
                  <Phone className="w-3 h-3 text-gray-400" />
                  <a href={`tel:${store.phone.replace(/\./g, "")}`} className="hover:text-red-600">
                    {store.phone}
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 pl-5">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(store.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-gray-800 hover:text-red-600 inline-flex items-center gap-1"
                >
                  <span>Xem đường đi</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

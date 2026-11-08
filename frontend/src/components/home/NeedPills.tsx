import Link from "next/link";
import { GraduationCap, Gamepad2, Palette, Laptop, ArrowRight } from "lucide-react";

const NEEDS = [
  {
    title: "Sinh viên – văn phòng",
    icon: GraduationCap,
    href: "/laptop?category=103",
  },
  {
    title: "Gaming",
    icon: Gamepad2,
    href: "/laptop?category=102",
  },
  {
    title: "Đồ họa",
    icon: Palette,
    href: "/laptop?category=104",
  },
  {
    title: "Mỏng nhẹ",
    icon: Laptop,
    href: "/laptop?category=105",
  },
];

export default function NeedPills() {
  return (
    <section className="py-4">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-base font-bold text-gray-900 mb-3">
          Bạn cần laptop cho việc gì?
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {NEEDS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex items-center justify-between p-3.5 bg-white border border-gray-200 rounded-md hover:border-red-500 hover:shadow-xs group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-md bg-gray-50 flex items-center justify-center text-gray-700 group-hover:bg-red-50 group-hover:text-red-600">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-gray-800 group-hover:text-red-600">
                    {item.title}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-600 group-hover:translate-x-0.5" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

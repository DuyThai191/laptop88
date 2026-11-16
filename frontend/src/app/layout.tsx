import type { Metadata } from "next";
import "./globals.css";
import ShopShell from "@/components/layout/ShopShell";
import QueryProvider from "@/components/providers/QueryProvider";

export const metadata: Metadata = {
  title: "Laptop88 - Hệ thống bán lẻ Laptop, máy tính chính hãng",
  description:
    "Laptop88 chuyên phân phối laptop chính hãng, laptop gaming, laptop văn phòng, linh kiện PC và phụ kiện máy tính giá tốt nhất thị trường.",
  keywords: "laptop88, laptop gaming, laptop sinh vien, laptop van phong, build pc",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white text-gray-900" suppressHydrationWarning>
        <QueryProvider>
          <ShopShell>{children}</ShopShell>
        </QueryProvider>
      </body>
    </html>
  );
}

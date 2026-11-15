"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Topbar from "@/components/layout/Topbar";
import Header from "@/components/layout/Header";
import Subnav from "@/components/layout/Subnav";
import Footer from "@/components/layout/Footer";
import ChatWidget from "@/components/chat/ChatWidget";
import { CompareProvider } from "@/lib/compare-context";
import CompareBar from "@/components/product/CompareBar";

export default function ShopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdminPath = pathname.startsWith("/admin");

  useEffect(() => {
    // Nếu đang ở trang storefront (không phải /admin) mà tài khoản đang là ADMIN -> Chuyển thẳng về /admin
    if (!isAdminPath) {
      try {
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const user = JSON.parse(userStr);
          if (user?.role === "ADMIN") {
            router.replace("/admin");
            return;
          }
        }
      } catch {
        // ignore
      }
    }
  }, [pathname, isAdminPath, router]);

  if (isAdminPath) {
    return <>{children}</>;
  }

  return (
    <CompareProvider>
      <Topbar />
      <Header />
      <Subnav />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
      <CompareBar />
    </CompareProvider>
  );
}

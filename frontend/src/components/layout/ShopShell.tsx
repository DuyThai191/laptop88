"use client";

import { usePathname } from "next/navigation";
import Topbar from "@/components/layout/Topbar";
import Header from "@/components/layout/Header";
import Subnav from "@/components/layout/Subnav";
import Footer from "@/components/layout/Footer";
import ChatWidget from "@/components/chat/ChatWidget";

export default function ShopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Topbar />
      <Header />
      <Subnav />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}

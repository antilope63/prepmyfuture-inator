"use client";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { usePathname } from "next/navigation";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage =
    pathname?.includes("/login") || pathname?.includes("/signup");

  return (
    <div>
      {!isAuthPage && <Navbar />}
      <div className="min-h-screen">{children}</div>
      {!isAuthPage && <Footer />}
    </div>
  );
}

import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "MotherLode CMI — Live Demo",
  description: "Public mine screening, geological evidence, and depth field cases.",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen text-text">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { ACIBot } from "@/components/ACIBot";

const description =
  "Explore historical mine records and documented field measurements in Colorado. Discuss a desktop review of the evidence for sampling a specific mine waste site.";

export const metadata: Metadata = {
  title: "MotherLode CMI — Per-Site Critical Minerals Intelligence",
  description,
  metadataBase: new URL("https://motherlodecmi.com"),
  openGraph: {
    title: "MotherLode CMI",
    description,
    url: "https://motherlodecmi.com",
    siteName: "MotherLode CMI",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MotherLode CMI",
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full text-text">
        <div className="ambient-bg" aria-hidden="true">
          <div className="ambient-blob ambient-blob-1"></div>
          <div className="ambient-blob ambient-blob-2"></div>
        </div>
        {children}
        <ACIBot />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { DemoClient } from "./DemoClient";

export const metadata: Metadata = {
  title: "MotherLode CMI — Live Demo",
  description: "Explore historical Colorado mine records and their supporting evidence in the public MotherLode CMI demo.",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default function DemoPage() {
  return <DemoClient />;
}

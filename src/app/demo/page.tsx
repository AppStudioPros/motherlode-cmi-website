import type { Metadata } from "next";
import { DemoClient } from "./DemoClient";

export const metadata: Metadata = {
  title: "MotherLode CMI — Live Demo",
  description: "MotherLode CMI live demonstration. Confidential.",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default function DemoPage() {
  return <DemoClient />;
}

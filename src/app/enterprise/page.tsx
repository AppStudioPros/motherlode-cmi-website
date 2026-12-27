import type { Metadata } from "next";
import CommandCenter from "@/components/enterprise/CommandCenter";
export const metadata: Metadata = {
  title: "Enterprise command center | MotherLode CMI",
  description:
    "Run a simulated mine operations case from the 7:42 AM marketplace inquiry to a 30-day review.",
  robots: { index: false, follow: true },
};
export default function EnterprisePage() {
  return <CommandCenter />;
}

import type { Metadata } from "next";
import DepthDocument from "./DepthDocument";

export const metadata: Metadata = {
  title: "Ute–Ulay millsite depth explorer | MotherLode CMI",
};

export default async function DepthPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string | string[];
    sample?: string | string[];
  }>;
}) {
  const { mode, sample } = await searchParams;
  return (
    <DepthDocument
      title="Ute–Ulay millsite depth explorer"
      mode={mode === "depth" ? "depth" : "surface"}
      sample={typeof sample === "string" ? sample : undefined}
    />
  );
}

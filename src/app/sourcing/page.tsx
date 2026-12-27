import { SiteHeader,SiteFooter } from "@/components/SiteChrome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Processor Sourcing | MotherLode CMI",
  description:
    "Share a processor specification for manual review against operator-authorized material. Start with a minimum lot, payable elements, impurity limits and delivery terms.",
  robots: { index: false, follow: false },
};

export default function SourcingPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen text-text">

      <section className="blueprint-bg border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-16 sm:py-20 md:py-24">
          <p className="text-sm font-semibold tracking-widest uppercase text-gold mb-4">Processor sourcing pilot</p>
          <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-5">What material can your plant accept?</h1>
          <p className="max-w-3xl text-base sm:text-lg md:text-xl text-light leading-relaxed">
            Share a nonconfidential summary of one feedstock specification. The CMI team can discuss a
            manual comparison if an operator authorizes review of a specific lot. Your plant decides
            whether the evidence warrants a sample.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="mailto:info@webdesignpros365.com?subject=MotherLode%20processor%20specification" className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gradient-to-r from-gold to-copper text-ink font-semibold hover:opacity-90 transition-opacity">Email a processor specification</a>
            <a href="/operators#intake" className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-gold/40 text-gold hover:bg-gold/10 transition-colors">Ask about an operator lot</a>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-14 sm:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-gold mb-3">Include in your specification</h2>
            <ul className="list-disc space-y-3 pl-5 text-base text-light leading-relaxed marker:text-gold">
              <li>Accepted material form and minimum lot size, with units.</li>
              <li>Payable elements, minimum grades and impurity limits.</li>
              <li>Preferred assay method and any required sample documentation.</li>
              <li>Delivery region, receiving window and transport constraints.</li>
            </ul>
          </article>
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-gold mb-3">How a comparison works</h2>
            <p className="text-base text-light leading-relaxed">For an agreed review, CMI lines up each requirement with the available assay, lot history or delivery information. Missing measurements stay open.</p>
            <p className="mt-4 text-base text-light leading-relaxed">The processor can request a sample, explain why the lot falls outside its limits, or identify the evidence it still needs. Availability and commercial terms require direct confirmation from the parties.</p>
          </article>
        </div>
      </section>

    </main>
    <SiteFooter />
    </>
  );
}

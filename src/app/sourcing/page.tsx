import type { Metadata } from "next";
import { MobileNav } from "@/components/MobileNav";

export const metadata: Metadata = {
  title: "Processor Sourcing | MotherLode CMI",
  description:
    "Share a processor specification for manual review against operator-authorized material. Start with a minimum lot, payable elements, impurity limits and delivery terms.",
  robots: { index: false, follow: false },
};

export default function SourcingPage() {
  return (
    <main className="relative min-h-screen text-text">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 backdrop-blur bg-ink/70 border-b border-white/5">
        <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-gold to-copper flex items-center justify-center">
              <span className="text-ink font-bold text-sm">M</span>
            </div>
            <span className="font-semibold tracking-tight">MotherLode CMI</span>
          </a>
          <div className="hidden lg:flex items-center gap-7 text-sm">
            <a href="/#platform" className="text-muted hover:text-text transition-colors">Platform</a>
            <a href="/marketplace" className="text-muted hover:text-text transition-colors">Marketplace</a>
            <a href="/sourcing" className="text-gold transition-colors">Sourcing</a>
            <a href="/operators" className="text-muted hover:text-text transition-colors">Operators</a>
            <a href="/compliance" className="text-muted hover:text-text transition-colors">Compliance</a>
            <a href="/#team" className="text-muted hover:text-text transition-colors">Team</a>
            <a href="/#contact" className="px-4 py-1.5 rounded border border-gold/40 text-gold hover:bg-gold/10 transition-colors">Contact</a>
          </div>
          <MobileNav includeTablets />
        </nav>
      </header>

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

      {/* Footer */}
      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-10 text-center">
          <div className="text-sm text-muted mb-2">
            MotherLode Sourcing is a sub-product of MotherLode CMI, a product of{" "}
            <a href="https://lucidtechlabsllc.com" className="text-gold hover:underline">Lucid Tech LLC</a>.
          </div>
          <div className="text-xs text-muted">
            &copy; {new Date().getFullYear()} Lucid Tech LLC. All rights reserved.
          </div>
          <div className="text-xs text-muted mt-4 flex items-center justify-center gap-4">
            <a href="/terms" className="hover:text-gold transition-colors">Terms of Service</a>
            <span>&middot;</span>
            <a href="/privacy" className="hover:text-gold transition-colors">Privacy Policy</a>
            <span>&middot;</span>
            <a href="/disclosures" className="hover:text-gold transition-colors">Disclosures</a>
            <span>&middot;</span>
            <a href="/compliance" className="hover:text-gold transition-colors">Compliance</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

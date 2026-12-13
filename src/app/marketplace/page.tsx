import type { Metadata } from "next";
import { MobileNav } from "@/components/MobileNav";

export const metadata: Metadata = {
  title: "Marketplace | MotherLode CMI",
  description:
    "Explore plans for a mineral marketplace and request a source review for a mine claim, mineral-rights inquiry or material lot.",
};

export default function MarketplacePage() {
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
            <a href="/marketplace" className="text-gold transition-colors">Marketplace</a>
            <a href="/sourcing" className="text-muted hover:text-text transition-colors">Sourcing</a>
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
          <p className="text-sm font-semibold tracking-widest uppercase text-gold mb-4">Marketplace in development</p>
          <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-5">What can a buyer verify before making an offer?</h1>
          <p className="max-w-3xl text-base sm:text-lg md:text-xl text-light leading-relaxed">
            We are developing a marketplace for mine claims, mineral rights and mineral-bearing material.
            Public listings and bidding are planned. For a property or lot already under consideration,
            a buyer or broker can ask us to scope a review of its supporting records.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="mailto:marketplace@motherlodecmi.com?subject=Pre-purchase%20record%20review" className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gradient-to-r from-gold to-copper text-ink font-semibold hover:opacity-90 transition-opacity">Discuss a buyer review</a>
            <a href="/demo" className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-gold/40 text-gold hover:bg-gold/10 transition-colors">Explore the Colorado demo</a>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-14 sm:py-20">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">What to ask about a listing</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-7">
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h3 className="text-xl font-semibold text-gold mb-3">The property</h3>
            <p className="text-base text-light leading-relaxed">Which claim, parcel or workings does the seller mean? A district name on a historical map can cover several mines.</p>
          </article>
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h3 className="text-xl font-semibold text-gold mb-3">The material</h3>
            <p className="text-base text-light leading-relaxed">Did anyone sample this particular pile? Check the sample ID, collection date, units and whether the material has since moved or been milled.</p>
          </article>
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h3 className="text-xl font-semibold text-gold mb-3">The next decision</h3>
            <p className="text-base text-light leading-relaxed">Which missing record or field test would change the terms of an offer? Identify it before budgeting for sampling or processing.</p>
          </article>
        </div>
        <p className="mt-8 text-base text-light leading-relaxed">
          Operators can <a href="/operators#intake" className="text-gold underline underline-offset-4">request a screening pilot</a>.
          Processors can <a href="/sourcing" className="text-gold underline underline-offset-4">share material requirements</a>.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-10 text-center">
          <div className="text-sm text-muted mb-2">
            MotherLode CMI is a product of <a href="https://lucidtechlabsllc.com" className="text-gold hover:underline">Lucid Tech LLC</a>.
          </div>
          <div className="text-xs text-muted">
            © {new Date().getFullYear()} Lucid Tech LLC. All rights reserved.
          </div>
          <div className="text-xs text-muted mt-4 flex items-center justify-center gap-4">
            <a href="/terms" className="hover:text-gold transition-colors">Terms of Service</a>
            <span>·</span>
            <a href="/privacy" className="hover:text-gold transition-colors">Privacy Policy</a>
            <span>·</span>
            <a href="/disclosures" className="hover:text-gold transition-colors">Disclosures</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

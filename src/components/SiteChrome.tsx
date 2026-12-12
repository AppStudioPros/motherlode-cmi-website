import { CommodityTicker } from "./CommodityTicker";
import { MobileNav } from "./MobileNav";

export function SiteHeader() {
  return (
    <>
      <CommodityTicker />
      <header data-site-header className="sticky top-0 z-50 backdrop-blur bg-ink/70 border-b border-white/5">
        <nav className="max-w-6xl mx-auto px-6 h-24 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3 group">
            <img src="/motherlode-cmi-mark.png" alt="MotherLode CMI" style={{height: "72px", width: "auto"}} />
            <span className="font-semibold tracking-tight text-lg">MotherLode CMI</span>
          </a>
          <div className="hidden md:flex items-center gap-6 lg:gap-7 text-sm">
            <a href="/#platform" className="text-muted hover:text-text transition-colors">Platform</a>
            <a href="/marketplace" className="text-muted hover:text-text transition-colors">Marketplace</a>
            <a href="/sourcing" className="text-muted hover:text-text transition-colors">Sourcing</a>
            <a href="/operators" className="text-muted hover:text-text transition-colors">Operators</a>
            <a href="/compliance" className="text-muted hover:text-text transition-colors">Compliance</a>
            <a href="/#team" className="text-muted hover:text-text transition-colors">Team</a>
            <a href="/#contact" className="px-4 py-1.5 rounded border border-gold/40 text-gold hover:bg-gold/10 transition-colors">Contact</a>
          </div>
          <MobileNav />
        </nav>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer data-site-footer className="border-t border-white/5">
      <div className="max-w-6xl mx-auto px-6 py-10 text-center">
        <div className="flex justify-center mb-6">
          <img src="/motherlode-cmi-logo.png" alt="MotherLode CMI" style={{height: "52px", width: "auto", opacity: 0.7}} />
        </div>
        <div className="text-sm text-muted mb-2">
          MotherLode CMI is a product of <a href="https://lucidtechlabsllc.com" className="text-gold hover:underline">Lucid Tech LLC</a>, sister to <a href="https://motherlodereservoir.com" className="text-gold hover:underline">MotherLode Reservoir</a>.
        </div>
        <div className="text-xs text-muted">
          © {new Date().getFullYear()} Lucid Tech LLC. All rights reserved. U.S. Provisional Patent Application Filed.
        </div>
        <div className="mt-5 mb-1">
          <a
            href="/demo"
            className="inline-block px-5 py-2 rounded-full text-xs font-medium border border-gold/40 text-gold hover:bg-gold/10 transition-colors tracking-wide"
          >
            Try the Demo →
          </a>
        </div>
        <div className="text-xs text-muted mt-4 flex flex-wrap items-center justify-center gap-4">
          <a href="/terms" className="hover:text-gold transition-colors">Terms of Service</a>
          <span>·</span>
          <a href="/privacy" className="hover:text-gold transition-colors">Privacy Policy</a>
          <span>·</span>
          <a href="/disclosures" className="hover:text-gold transition-colors">Disclosures</a>
          <span>·</span>
          <a href="/investor" className="hover:text-gold transition-colors">Investor Overview</a>
        </div>
      </div>
    </footer>
  );
}

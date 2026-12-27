import { SiteHeader,SiteFooter } from "@/components/SiteChrome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Marketplace | MotherLode CMI",
  description:
    "Introduce a mining claim, mineral rights or a feedstock lot. Buyers and brokers can request a records review, and processors can share their specifications.",
};

export default function MarketplacePage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen text-text">

      <section className="blueprint-bg border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-16 sm:py-20 md:py-24">
          <p className="text-sm font-semibold tracking-widest uppercase text-gold mb-4">MotherLode Marketplace</p>
          <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-5">Mine claims, mineral rights and feedstock.</h1>
          <p className="max-w-3xl text-base sm:text-lg md:text-xl text-light leading-relaxed">
            A claim for sale, a mineral lease and a lot of tailings each need different evidence.
            Owners can introduce an opportunity, buyers and brokers can request a records review,
            and processors can tell us what their plants can accept.
          </p>
          <p className="mt-4 max-w-3xl text-light">The team handles inquiries directly. Public listings and bidding are in development.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="#inquiries" className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gradient-to-r from-gold to-copper text-ink font-semibold hover:opacity-90 transition-opacity">Start a marketplace inquiry</a>
            <a href="/sample-report.pdf" className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-gold/40 text-gold hover:bg-gold/10 transition-colors">Read a sample records review (PDF)</a>
          </div>
        </div>
      </section>

      <section id="inquiries" className="scroll-mt-24 max-w-5xl mx-auto px-5 sm:px-6 py-14 sm:py-20" aria-labelledby="inquiry-title">
        <h2 id="inquiry-title" className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">What would you like to bring to the market?</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-7">
          <article className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-xl font-semibold text-gold mb-3">Owners and sellers</h3>
            <p className="text-base text-light leading-relaxed mb-5">For a sale or lease, describe the claim or rights you represent and the terms you’re considering. For a material lot, identify its origin, approximate quantity and which samples belong to it.</p>
            <a className="mt-auto text-gold underline underline-offset-4" href="mailto:info@webdesignpros365.com?subject=MotherLode%20Marketplace%20%E2%80%94%20seller%20introduction">Email a seller introduction</a>
          </article>
          <article className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-xl font-semibold text-gold mb-3">Buyers and brokers</h3>
            <p className="text-base text-light leading-relaxed mb-5">Already looking at a property or lot? Send the public listing and the question that would change your offer. We can scope a review even when the listing is on another marketplace.</p>
            <a className="mt-auto text-gold underline underline-offset-4" href="mailto:info@webdesignpros365.com?subject=MotherLode%20Marketplace%20%E2%80%94%20buyer%20or%20broker%20review">Request a listing review</a>
          </article>
          <article className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-xl font-semibold text-gold mb-3">Processors and refiners</h3>
            <p className="text-base text-light leading-relaxed mb-5">Specify the material your plant accepts, the minimum lot, payable elements, impurity limits and delivery region. Those criteria guide a manual comparison with material an operator authorizes for review.</p>
            <a className="mt-auto text-gold underline underline-offset-4" href="/sourcing">Share a feedstock specification</a>
          </article>
        </div>
        <p className="mt-5 text-sm text-muted">Start with public or nonconfidential information. A marketplace inquiry goes to the team for review.</p>
      </section>

      <section className="border-t border-white/10 bg-surface/30">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">What would change the deal?</h2>
          <p className="max-w-3xl text-light leading-relaxed">A seller may have an assay from a historic mill. A processor needs to know whether the sample represents the lot on offer today. Checking the sample date, the pile it came from and what has moved since can tell both parties whether a new test is worth paying for.</p>
          <a className="mt-5 inline-block text-gold underline underline-offset-4" href="/operators#intake">Discuss screening a specific pile</a>
        </div>
      </section>

    </main>
    <SiteFooter />
    </>
  );
}

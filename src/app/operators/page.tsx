import { SiteHeader,SiteFooter } from "@/components/SiteChrome";
import type { Metadata } from "next";
import { OperatorIntakeForm } from "@/components/OperatorIntakeForm";

export const metadata: Metadata = {
  title: "Operator Screening Pilot | MotherLode CMI",
  description:
    "Mine owners and engineering firms can request a desktop screening pilot for one mine waste pile and the next sampling decision.",
  robots: { index: false, follow: false },
};

export default function OperatorsPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen text-text">

      <section className="blueprint-bg border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-16 sm:py-20 md:py-24">
          <p className="text-sm font-semibold tracking-widest uppercase text-gold mb-4">Operator screening pilot</p>
          <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-5">Is this pile worth sampling?</h1>
          <p className="max-w-3xl text-base sm:text-lg md:text-xl text-light leading-relaxed">
            Mine owners, operators and engineering firms can request a desktop review of one waste-rock
            pile, tailings deposit or archived sample. Start with the decision you need to make and the
            records you have permission to share.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="#intake" className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gradient-to-r from-gold to-copper text-ink font-semibold hover:opacity-90 transition-opacity">Discuss a screening pilot</a>
            <a href="/demo/depth?mode=depth" className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-gold/40 text-gold hover:bg-gold/10 transition-colors">See the Ute–Ulay measurements</a>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-gold mb-3">What to bring</h2>
            <p className="text-base text-light leading-relaxed">Identify the site, the material and who can authorize review. Mention any maps, processing history or assays tied to it. A general location and a short description are enough for the inquiry.</p>
          </article>
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-gold mb-3">What the pilot would deliver</h2>
            <p className="text-base text-light leading-relaxed">A site report and review call covering the source records, what they establish, unresolved questions and a recommendation to sample, defer or stop. Before work starts, we agree on the scope, fee and technical reviewer. Field and lab work are scoped separately.</p>
          </article>
        </div>
      </section>

      <section id="intake" className="scroll-mt-20 border-y border-white/10 bg-surface/30">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">Request a screening discussion</h2>
          <p className="mb-7 text-base text-light leading-relaxed">Tell us which decision you face. Use a nonconfidential summary and keep private records for an agreed review.</p>
          <OperatorIntakeForm />
        </div>
      </section>

    </main>
    <SiteFooter />
    </>
  );
}

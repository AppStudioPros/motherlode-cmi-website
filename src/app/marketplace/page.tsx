import MarketTablet from "@/components/market/MarketTablet";
import Icon from "@/components/FieldIcons";
import s from "./marketplace.module.css";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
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
        <MarketTablet />
        <section className={s.bridge} aria-labelledby="case-name">
          <a href="/enterprise?lot=CB-18">
            <div className={s.caseTime}>
              <span>Case demo</span>
              <strong>
                7:42 <small>AM</small>
              </strong>
            </div>
            <div>
              <h2 id="case-name">One inquiry. Three problems.</h2>
              <p>
                Follow 18,000 tons from the buyer’s request to a 30-day review.
              </p>
            </div>
            <span className={s.go}>
              Enterprise command center <Icon name="arrow" />
            </span>
          </a>
        </section>
        <section
          id="inquiries"
          className="scroll-mt-8 mx-auto w-[var(--shell)] py-14 sm:py-20"
          aria-labelledby="inquiry-title"
        >
          <h2
            id="inquiry-title"
            className="text-2xl sm:text-3xl font-bold tracking-tight mb-4"
          >
            What would you like to bring to the market?
          </h2>
          <div className="grid md:grid-cols-3 gap-5 mt-7">
            <article className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold text-gold mb-3">
                Owners and sellers
              </h3>
              <p className="text-base text-light leading-relaxed mb-5">
                For a sale or lease, describe the claim or rights you represent
                and the terms you’re considering. For a material lot, identify
                its origin, approximate quantity and which samples belong to it.
              </p>
              <a
                className="mt-auto text-gold underline underline-offset-4"
                href="mailto:info@webdesignpros365.com?subject=MotherLode%20Marketplace%20%E2%80%94%20seller%20introduction"
              >
                Email a seller introduction
              </a>
            </article>
            <article className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold text-gold mb-3">
                Buyers and brokers
              </h3>
              <p className="text-base text-light leading-relaxed mb-5">
                Already looking at a property or lot? Send the public listing
                and the question that would change your offer. We can scope a
                review even when the listing is on another marketplace.
              </p>
              <a
                className="mt-auto text-gold underline underline-offset-4"
                href="mailto:info@webdesignpros365.com?subject=MotherLode%20Marketplace%20%E2%80%94%20buyer%20or%20broker%20review"
              >
                Request a listing review
              </a>
            </article>
            <article className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold text-gold mb-3">
                Processors and refiners
              </h3>
              <p className="text-base text-light leading-relaxed mb-5">
                Specify the material your plant accepts, the minimum lot,
                payable elements, impurity limits and delivery region. Those
                criteria guide a manual comparison with material an operator
                authorizes for review.
              </p>
              <a
                className="mt-auto text-gold underline underline-offset-4"
                href="/sourcing"
              >
                Share a feedstock specification
              </a>
            </article>
          </div>
          <p className="mt-5 text-sm text-muted">
            The team handles real inquiries directly. Share public or
            nonconfidential information only. The tablet is a simulation. Public
            listings and bidding are in development.
          </p>
        </section>

        <section className="border-t border-white/10 bg-[#12191b]">
          <div className="w-[var(--shell)] mx-auto py-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
              What would change the deal?
            </h2>
            <p className="max-w-3xl text-light leading-relaxed">
              A seller may have an assay from a historic mill. A processor needs
              to know whether the sample represents the lot on offer today.
              Checking the sample date, the pile it came from and what has moved
              since can tell both parties whether a new test is worth paying
              for.
            </p>
            <a
              className="mt-5 inline-block text-gold underline underline-offset-4"
              href="/operators#intake"
            >
              Discuss screening a specific pile
            </a>
            <a
              className="mt-5 sm:ml-8 block sm:inline-block text-gold underline underline-offset-4"
              href="/sample-report.pdf"
            >
              Read a sample records review (PDF)
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

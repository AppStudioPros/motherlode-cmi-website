import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Compliance and federal research programs | MotherLode CMI",
  description:
    "How to scope a mine-screening review, document permission to use site records, and identify requirements for federal research.",
};

const sourceLink = "font-medium text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold";

export default function CompliancePage() {
  return (
    <div className="relative min-h-screen text-text">
      <SiteHeader />
      <main>
        <section className="blueprint-bg border-b border-white/10">
          <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
            <p className="mb-4 text-sm uppercase tracking-widest text-gold">Compliance</p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
              What can a site review establish?
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-light">
              A historical assay can tell you what was measured in a particular sample.
              Deciding whether to take a new sample also requires knowing where the
              material came from, what processing it underwent and who can authorize access.
            </p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-6 py-14 md:py-20 space-y-14">
          <section aria-labelledby="records">
            <h2 id="records" className="mb-6 text-2xl font-bold sm:text-3xl">Before sharing site records</h2>
            <dl className="max-w-3xl divide-y divide-white/10">
              <div className="pb-5">
                <dt className="text-lg font-semibold">Identify the material</dt>
                <dd className="mt-2 text-light leading-relaxed">Identify the pile, workings or sample interval. Include the document date, source and units for each measurement. Note whether the material has since moved or been processed.</dd>
              </div>
              <div className="py-5">
                <dt className="text-lg font-semibold">Establish permission</dt>
                <dd className="mt-2 text-light leading-relaxed">Start an inquiry with a general site description. Before exchanging private maps, assays or ownership records, agree who may review them and whether findings may be shared or published.</dd>
              </div>
              <div className="pt-5">
                <dt className="text-lg font-semibold">Define the decision</dt>
                <dd className="mt-2 text-light leading-relaxed">A desktop review can identify a gap worth sampling. Estimating recoverable metal requires representative sampling and recovery testing. Land access and rights to the material require their own verification.</dd>
              </div>
            </dl>
          </section>

          <section id="federal" className="scroll-mt-28 border-t border-white/10 pt-10" aria-labelledby="federal-title">
            <h2 id="federal-title" className="mb-4 text-2xl font-bold sm:text-3xl">Federal research and pilot programs</h2>
            <p className="max-w-3xl leading-relaxed text-light">
              Two public programs illustrate where site evidence could contribute to recovery research.
              The agencies publish their own eligibility criteria, selections and reporting requirements.
            </p>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <article className="rounded-xl border border-white/10 bg-surface/50 p-6">
                <h3 className="text-lg font-semibold">EPA research on waste materials</h3>
                <p className="mt-3 mb-4 text-light leading-relaxed">
                  EPA’s STAR opportunity covers recovery and recycling of critical minerals from waste.
                  A potential research lead can use the notice to check applicant eligibility and how it would test and share a recovery method.
                </p>
                <a className={sourceLink} href="https://simpler.grants.gov/opportunity/12cc1bc5-fd12-479e-ae59-fb959d4c8b03">Read the EPA funding notice</a>
              </article>
              <article className="rounded-xl border border-white/10 bg-surface/50 p-6">
                <h3 className="text-lg font-semibold">DOE industrial recovery projects</h3>
                <p className="mt-3 mb-4 text-light leading-relaxed">
                  DOE’s 2026 selections describe bench and pilot projects for specific industrial feedstocks.
                  An operator can compare the material named in a project with what its own site records and assays establish.
                </p>
                <a className={sourceLink} href="https://www.energy.gov/cmei/articles/does-office-critical-minerals-and-energy-innovation-announces-162-million-accelerate">Read the DOE project selections</a>
              </article>
            </div>
          </section>

          <section className="border-t border-white/10 pt-10">
            <h2 className="text-2xl font-bold">Discuss a project requirement</h2>
            <p className="mt-3 mb-5 max-w-2xl leading-relaxed text-light">
              Include the public notice or project reference and the evidence you need. For a mine-site review, use the operator inquiry.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <a className={sourceLink} href="mailto:info@webdesignpros365.com?subject=MotherLode%20CMI%20program%20inquiry">Email a program inquiry</a>
              <a className={sourceLink} href="/operators#intake">Discuss a screening pilot</a>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

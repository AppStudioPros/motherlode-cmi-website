import { SiteHeader,SiteFooter } from "@/components/SiteChrome";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclosures — MotherLode CMI",
  description: "Disclosures regarding the MotherLode CMI platform and outputs.",
};

export default function DisclosuresPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen text-text">

      <article className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-sm text-muted uppercase tracking-wider mb-4">Legal</p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Disclosures</h1>
        <p className="text-muted mb-12">Updated December 28, 2026</p>

        <Section title="Forward-Looking Statements">
          <p>
            Material on this site may include forward-looking statements regarding the capabilities, roadmap, partnerships, and commercial outcomes of the MotherLode CMI platform. Forward-looking statements reflect current expectations and assumptions and are not guarantees of future results. Actual outcomes may differ materially.
          </p>
        </Section>

        <Section id="aci-patent" title="Adaptive Compound Intelligence (ACI)">
          <p>
            U.S. Patent No. <strong>12,839,131</strong>, <em>Systems and methods for adaptive compound intelligence</em>,
            issued December 22, 2026. The patent names Larry Corey Strange as inventor.{" "}
            <a href="https://eureka.patsnap.com/patent/US12839131B1" className="underline underline-offset-4">Read the grant and claims (US12839131B1)</a>.
          </p>
          <p>
            The patent reference on MotherLode CMI identifies the ACI technology. The issued claims define its scope.
            The reference does not imply patent coverage of every site feature, dataset or mining method.
            Separate provisional filings for MotherLode CMI are distinct from this grant.
          </p>
        </Section>

        <Section title="Outputs Are Informational">
          <p>
            Predictions, confidence intervals, reports, dashboards, and other outputs of the platform are decision-support information. They are not professional engineering, geological, environmental, legal, financial, or regulatory advice. Decisions based on the outputs are the responsibility of the user and should be validated against on-site data, professional judgment, and applicable regulations.
          </p>
        </Section>

        <Section title="Demonstration Material">
          <p>
            The public Colorado atlas uses representative mine records. The Ute–Ulay field case identifies measurements from a historical environmental investigation. A screening estimate, an AI summary and a reported laboratory measurement carry different evidentiary weight. Check the original source, material and units before using a figure to plan fieldwork.
          </p>
          <p>
            The <Link href="/validation">historical validation exercise</Link> uses fictional practice rows.
            SRK’s published findings describe its own review of Cross Mine records.
            They do not measure CMI’s accuracy or establish a current Caribou inventory.
            Lantern Peak Mine and all of its screening inputs are fictional.
          </p>
        </Section>

        <Section title="No Solicitation of Investment">
          <p>
            Nothing on this site constitutes an offer to sell, or a solicitation of an offer to buy, securities or other investment products. Any future investment opportunity will be conducted through appropriate channels and subject to applicable securities laws.
          </p>
        </Section>

        <Section title="Affiliations">
          <p>
            Named team members and advisors are listed in their individual or institutional capacity as identified. Listing of a person or institution does not constitute an endorsement by that institution unless expressly stated. Where institutional roles or appointments are referenced, the platform itself is operated by Lucid Tech LLC.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Questions regarding these disclosures can be directed to <a href="mailto:info@webdesignpros365.com" className="text-gold hover:underline">info@webdesignpros365.com</a>.
          </p>
        </Section>
      </article>

    </main>
    <SiteFooter />
    </>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10" id={id}>
      <h2 className="text-xl md:text-2xl font-bold tracking-tight mb-4 text-gold">{title}</h2>
      <div className="text-light text-base leading-relaxed space-y-4 [&_a]:text-gold [&_a]:hover:underline">
        {children}
      </div>
    </section>
  );
}

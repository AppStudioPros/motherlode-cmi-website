import type { Metadata } from "next";
import Icon from "@/components/FieldIcons";
import RecoveryScenario from "@/components/RecoveryScenario";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import s from "./recovery.module.css";

const title = "Tailings & Recovery | MotherLode CMI";
const description =
  "Compare historical mill records with present-day testing options. Try an illustrative copper recovery model and discuss a desktop review of one tailings deposit.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/recovery" },
  twitter: { card: "summary", title, description },
};

const review = [
  {
    icon: "history",
    label: "Mill records",
    heading: "What did the mill target?",
    body: "Trace the metals the operator sold, the process used and where the mill sent its tailings. Look for a documented reason for closure. If the records are silent, leave that question open.",
  },
  {
    icon: "sample",
    label: "Sample evidence",
    heading: "What remains in the material?",
    body: "An assay measures the concentration of a metal in a sample. Check location, depth and date before connecting a result to a deposit, especially if crews later moved or mixed the material.",
  },
  {
    icon: "plant",
    label: "Recovery testing",
    heading: "What could change today?",
    body: "If fine particles escaped the old mill, a lab could test a different separation process. A recovery test measures how much metal reaches the product under those specific conditions.",
  },
] as const;

export default function RecoveryPage() {
  return (
    <>
      <SiteHeader />
      <main className={s.page}>
        <section className={s.hero} aria-labelledby="recovery-title">
          <div className={s.wrap}>
            <p className={s.eyebrow}>Tailings &amp; Recovery</p>
            <h1 id="recovery-title">
              What did the mill <em>leave behind?</em>
            </h1>
            <p className={s.lead}>
              Tailings are the material left after a mill processes ore.
              MotherLode CMI helps operators use historical records to decide
              whether a deposit merits another round of testing.
            </p>
            <div className={s.actions}>
              <a className={s.primary} href="#economics">
                Try the recovery model <Icon name="chart" />
              </a>
              <a className={s.secondary} href="/#demo">
                Explore the tablet demo <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>

        <section className={s.wrap} aria-label="From mill records to testing">
          <ol className={s.review}>
            {review.map((step) => (
              <li key={step.label}>
                <p className={s.step}>
                  <Icon name={step.icon} size={21} />
                  {step.label}
                </p>
                <h2>{step.heading}</h2>
                <p className={s.copy}>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.wrap} aria-labelledby="model-title" id="economics">
          <div className={s.intro}>
            <div>
              <p className={s.eyebrow}>Processing economics</p>
              <h2 id="model-title">What recovery would cover processing?</h2>
            </div>
            <p className={s.copy}>
              Adjust the four assumptions to see where recovered copper value
              meets processing cost. The numbers are hypothetical and unrelated
              to any mine in the atlas. A positive difference alone cannot
              establish profitability.
            </p>
          </div>
          <RecoveryScenario />
        </section>

        <section className={s.decision} aria-labelledby="decision-title">
          <div className={s.wrap}>
            <div>
              <p className={s.eyebrow}>Operator screening</p>
              <h2 id="decision-title">Is it time to sample?</h2>
              <p className={s.copy}>
                Bring a nonconfidential summary of one deposit and the decision
                you face. The pilot starts with a desktop review. Field and lab
                work require a separate scope.
              </p>
              <div className={s.actions}>
                <a className={s.primary} href="/operators#intake">
                  Discuss a pilot <Icon name="arrow" />
                </a>
                <a className={s.report} href="/sample-report.pdf">
                  <Icon name="document" /> Sample report (PDF)
                </a>
              </div>
            </div>
            <dl className={s.choices}>
              <div>
                <dt><Icon name="check" size={20} /> Plan sampling</dt>
                <dd className={s.copy}>
                  The records point to a specific deposit, access is authorized
                  and a qualified team can design a representative sampling plan
                  that could change the decision.
                </dd>
              </div>
              <div>
                <dt><Icon name="pause" size={20} /> Hold for evidence</dt>
                <dd className={s.copy}>
                  The pile location is uncertain, an old assay lacks a sample
                  record or access remains unresolved. Close those gaps before
                  committing to fieldwork.
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

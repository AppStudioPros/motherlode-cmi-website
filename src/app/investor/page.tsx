import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import Icon from "@/components/FieldIcons";
import { CapitalPlan, SubscriptionModel } from "./Scenarios";
import s from "./investor.module.css";

export const metadata: Metadata = {
  title: "Investor overview | MotherLode CMI",
  description:
    "Explore the proposed $3M–$5M product launch, marketing plan and subscription model for MotherLode CMI. Try the enterprise case and review the underlying evidence.",
};

const team = [
  ["Larry Corey Strange", "Platform engineering & ACI"],
  ["Riley McAllister", "Mine operations & field safety"],
  ["Douglas B. Chrisey, Ph.D.", "Materials science advisor"],
  ["John Kennedy", "General operations"],
];

export default function InvestorPage() {
  return (
    <>
      <SiteHeader />
      <main className={s.main}>
        <section className={s.hero}>
          <div className={s.wrap}>
            <div className={s.kicker}>
              MotherLode CMI &nbsp; / &nbsp; Investor overview
            </div>
            <h1>
              Which sites are
              <br />
              <em>worth testing?</em>
            </h1>
            <p>
              Mine operators need to know what the old mill recovered and
              whether the last assay still applies. MotherLode CMI helps them
              decide where to spend their next sampling dollar.
            </p>
            <div className={s.actions}>
              <a className={s.button} href="#capital">
                Explore the $3M–$5M plan <Icon name="down" />
              </a>
              <a href="/enterprise?lot=CB-18">
                Run the 7:42 AM demo <Icon name="diagonal" />
              </a>
            </div>
          </div>
        </section>

        <section id="capital" className={s.band}>
          <div className={s.wrap}>
            <div className={s.heading} data-aci-avoid="">
              <div>
                <div className={s.kicker}>
                  01 &nbsp; / &nbsp; Proposed fundraising range
                </div>
                <h2>
                  <em>$3M–$5M</em> in one round
                </h2>
              </div>
              <p>
                The $3M minimum would fund a finished, working product and the
                marketing to reach its first customers. Choose a round size to
                see how the budget changes for enterprise sales and regional
                expansion.
              </p>
            </div>
            <CapitalPlan />
            <p className={s.note}>
              These are proposed uses of capital and targets for review. The
              figures do not represent money raised, completed contracts, a
              company valuation or terms of an offering.
            </p>
          </div>
        </section>

        <section id="business-model" className={s.band}>
          <div className={s.split}>
            <div>
              <div className={s.kicker}>02 &nbsp; / &nbsp; Business model</div>
              <h2>
                Will an operator <em>come back?</em>
              </h2>
              <p>
                The first sale to test is a fixed-fee review of one site. The
                stronger signal is an operator paying to review another pile or
                keep the evidence current across a portfolio.
              </p>
              <dl className={s.products}>
                <div>
                  <dt>Operator subscription</dt>
                  <dd>
                    Keep a site’s records, samples and review decisions together
                    as conditions change.
                  </dd>
                </div>
                <div>
                  <dt>Enterprise subscription</dt>
                  <dd>
                    Coordinate crews and lab work across sites. Control what
                    each buyer can see and review the outcome with a supervisor.
                  </dd>
                </div>
              </dl>
              <p className={s.note}>
                The model counts annual subscriptions only. It excludes one-time
                reviews, marketplace fees, grants and potential licensing deals.
              </p>
            </div>
            <SubscriptionModel />
          </div>
        </section>

        <section className={s.band}>
          <div className={s.wrap}>
            <div className={s.kicker}>03 &nbsp; / &nbsp; Product evidence</div>
            <h2>
              Follow the <em>decision.</em>
            </h2>
            <div className={s.evidence}>
              <div>
                <div className={s.kicker}>
                  <Icon name="history" /> Historical record
                </div>
                <h3>Lamartine, Colorado</h3>
                <p>
                  A USGS report says the mill processed material from the shaft
                  dump in 1951–52. Before paying to sample it, an operator needs
                  to establish what remains and who can authorize access.
                </p>
                <div className={s.links}>
                  <a href="/sample-report.pdf">
                    Sample review (PDF) <Icon name="diagonal" />
                  </a>
                  <a href="/recovery#economics">
                    Test recovery assumptions <Icon name="diagonal" />
                  </a>
                </div>
              </div>
              <div>
                <div className={s.kicker}>
                  <Icon name="layers" /> Enterprise simulation
                </div>
                <h3>Copper Basin, 7:42 AM</h3>
                <p>
                  A buyer asks about 18,000 short tons of tailings. The March
                  assay predates an April move. ACI suggests the cheaper crew.
                  Choose whether the earlier slot is worth the extra cost, then
                  compare your plan with the simulated result on day 30.
                </p>
                <div className={s.links}>
                  <a href="/marketplace#market-demo">
                    Explore Marketplace <Icon name="diagonal" />
                  </a>
                  <a href="/enterprise?lot=CB-18">
                    Open the case <Icon name="diagonal" />
                  </a>
                </div>
              </div>
            </div>
            <p className={s.note}>
              The Colorado records illustrate the screening process. The
              enterprise case is fictional. Commercial validation requires paid
              deployments, measured field results and renewals.
            </p>
          </div>
        </section>

        <section className={s.band}>
          <div className={s.split}>
            <div>
              <div className={s.kicker}>
                04 &nbsp; / &nbsp; Team & technology
              </div>
              <h2>
                What changed <em>the call?</em>
              </h2>
              <p>
                A supervisor may know that a crew needs an extra day for access.
                The enterprise demo records what Adaptive Compound Intelligence
                (ACI) suggested, why the supervisor changed course and what
                happened. At the next review, the team can decide whether to
                change its planning rules.
              </p>
              <div className={s.links}>
                <a href="/disclosures#aci-patent">
                  ACI · U.S. Patent 12,839,131 <Icon name="diagonal" />
                </a>
              </div>
            </div>
            <div>
              <dl className={s.team}>
                {team.map(([name, role]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{role}</dd>
                  </div>
                ))}
              </dl>
              <div className={s.links}>
                <a href="/#team">
                  Meet the team <Icon name="diagonal" />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section className={s.contact}>
          <div className={s.wrap}>
            <h2>
              Review the <em>launch plan.</em>
            </h2>
            <p>
              Ask about product readiness, the marketing budget or how the team
              plans to measure customer acquisition and renewals.
            </p>
            <a
              className={s.button}
              href="mailto:info@webdesignpros365.com?subject=MotherLode%20CMI%20%E2%80%94%20Investor%20overview"
            >
              Contact the team <Icon name="diagonal" />
            </a>
            <p className={s.note}>
              For information only. No offer to sell or solicitation to buy
              securities. <a href="/disclosures">Read disclosures</a>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

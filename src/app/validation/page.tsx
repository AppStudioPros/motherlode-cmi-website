import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { EvidenceBadge } from "@/components/Evidence";
import Icon from "@/components/FieldIcons";
import { getMine } from "../demo/_data/mines";
import evidence from "../demo/_data/caribou.json";
import { Replay, FictionalMine } from "./Workbench";
import s from "./validation.module.css";

export const metadata = {
  title: "Cross & Caribou | Historical validation | MotherLode CMI",
  description:
    "Follow dated Colorado mine records and compare a practice ledger with its source sheets. See what an independent test of CMI would require.",
};
const mine = getMine("caribou")!;
const { sources } = evidence;

const documents = [
  ...mine.history_events!.map(({ year, text, source, url }) => ({
    date: String(year),
    title: "Caribou Mine",
    text,
    links: [[source, url]],
  })),
  {
    date: "2011",
    title: "Cross Mine · laboratory test",
    text: "A flotation test at Cross produced a higher-grade concentrate but recovered less metal. The team decided against the extra cleaning step. This applies only to the material tested.",
    links: [["SRK · Table 14.1.9", sources.srk]],
    lab: true,
  },
  {
    date: "2023–24",
    title: "Consolidated Caribou Project",
    text: "American Clean Resources Group reported completing S-K 1300 assessments for 2021 and 2022. These filings announce the work. CMI has yet to review the signed assessments. S-K 1300 sets disclosure rules and gives no SEC rating to a mine.",
    links: [
      ["2023 Form 8-K", sources.a23],
      ["2024 Form 8-K", sources.a24],
      ["SEC mining disclosure rules", sources.sec],
    ],
  },
  {
    date: "Nov 2024",
    title: "Proposed mill trial",
    text: "A Colorado inspector recorded a proposal to send stockpiled ore to Sooner Lucky Strike Mill to produce about 50 tons of tailings for paste-backfill tests. The inspection raised permit questions. Completion and results remain unverified.",
    links: [["Colorado DRMS · p. 2", sources.dr24]],
  },
  {
    date: "Jul 2025",
    title: "Comstock area",
    text: "A Colorado inspection report describes historic mine waste dumps. That description alone cannot identify the contents, tonnage or ownership of any particular pile.",
    links: [["Colorado DRMS · p. 2", sources.drJuly]],
  },
];

export default function Validation() {
  return (
    <>
      <SiteHeader />
      <main className={s.page}>
        <section className={s.hero}>
          <div className={s.wrap}>
            <div className={s.kicker}>
              <Icon name="history" size={17} /> Historical validation &nbsp; /
              &nbsp; Colorado
            </div>
            <h1>
              What did the
              <br />
              <em>records miss?</em>
            </h1>
            <p>
              Caribou’s history raises a question about material left on site.
              At nearby Cross Mine, the gap was in the assay database. Follow
              the evidence behind each.
            </p>
            <nav className={s.actions} aria-label="Review options">
              <a className={s.primary} href="#compare">
                Try the record check <Icon name="arrow" size={17} />
              </a>
              <a className={s.secondary} href="#records">
                Read the sources <Icon name="down" size={16} />
              </a>
            </nav>
          </div>
        </section>

        <div className={s.wrap}>
          <aside className={s.status}>
            <div>
              <EvidenceBadge kind="Historical" />
              <h2>Caribou Mine</h2>
            </div>
            <p>{mine.inventory_note}</p>
            <a href="/demo?pin=caribou&view=3d">
              Open in Atlas <Icon name="diagonal" size={17} />
            </a>
          </aside>

          <Replay />
          <section id="records" className={s.section}>
            <div className={s.side}>
              <div className={s.kicker}>02 &nbsp; / &nbsp; Public record</div>
              <h2>Which material was on site?</h2>
              <p>
                Waste rock, stockpiled ore and mill tailings have different
                histories. A shipment or a proposal can’t tell us what remains
                in a pile today.
              </p>
              <div className={s.note}>
                <EvidenceBadge kind="Unverified" />
                <h3>Current inventory</h3>
                <p>
                  CMI assigns no score or value to Caribou. First identify one
                  authorized lot on a dated map, trace its movements and match
                  it to representative samples and lab results.
                </p>
                <a href="#fictional">Try a fictional mine instead →</a>
              </div>
            </div>
            <ol className={s.timeline}>
              {documents.map((doc) => (
                <li key={doc.date + doc.title}>
                  <span>{doc.date}</span>
                  <div>
                    <h3>{doc.title}</h3>
                    <p>{doc.text}</p>
                    {"lab" in doc && (
                      <details className={s.lab}>
                        <summary>Compare grade and recovery</summary>
                        <table
                          className={s.table}
                          data-aci-avoid
                          aria-label="Historical Cross Mine concentrate comparison"
                        >
                          <thead>
                            <tr>
                              <th>Measure</th>
                              <th>Rougher*</th>
                              <th>Cleaner</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <th>Gold g/t</th>
                              <td>168.16</td>
                              <td>222.58</td>
                            </tr>
                            <tr>
                              <th>Gold recovery</th>
                              <td>90.9%</td>
                              <td>63.8%</td>
                            </tr>
                            <tr>
                              <th>Silver g/t</th>
                              <td>3,820.4</td>
                              <td>4,758.8</td>
                            </tr>
                            <tr>
                              <th>Silver recovery</th>
                              <td>82.1%</td>
                              <td>54.0%</td>
                            </tr>
                          </tbody>
                        </table>
                        <p>
                          *SRK calculated the initial concentrate. Grade
                          measures metal per tonne of concentrate. Recovery
                          measures how much of the metal in the feed reached it.
                        </p>
                      </details>
                    )}
                    <div className={s.links}>
                      {doc.links.map(([label, url]) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {label} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section className={s.section} id="pilot">
            <div>
              <div className={s.kicker}>03 &nbsp; / &nbsp; Proposed pilot</div>
              <h2>Can CMI catch the gaps?</h2>
              <p>
                The historical outcome is public. A fair test needs records CMI
                hasn’t seen.
              </p>
              <a className={s.secondary} href="/#contact">
                Discuss a private review <Icon name="arrow" size={16} />
              </a>
            </div>
            <ol className={s.steps}>
              <li>
                <div>
                  <h3>Set aside the answer</h3>
                  <p>
                    An authorized operator provides a redacted earlier
                    spreadsheet, logs and certificates. An independent reviewer
                    holds back the corrected file.
                  </p>
                </div>
              </li>
              <li>
                <div>
                  <h3>Record both decisions</h3>
                  <p>
                    Compare a manual review with an ACI-assisted review on the
                    same inputs. Save the flagged rows, evidence, time taken,
                    operator changes and reasons before opening the answer.
                  </p>
                </div>
              </li>
              <li>
                <div>
                  <h3>Count the misses, too</h3>
                  <p>
                    Compare confirmed gaps, missed records, false alarms and
                    minutes spent. Resolve disagreements against the originals.
                    Retest any change on a fresh case.
                  </p>
                </div>
              </li>
            </ol>
          </section>
          <FictionalMine />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

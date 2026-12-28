import { EvidenceBadge, EvidenceKey } from "@/components/Evidence";
import MineTablet from "@/components/MineTablet";
import HomeAtlas from "@/components/atlas/HomeAtlas";
import FieldSample, { DepthLink } from "@/components/FieldSample";
import Icon from "@/components/FieldIcons";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import lamartineReview from "./demo/_data/lamartine-review.json";

import { MINES } from "./demo/_data/mines";
import styles from "./home.module.css";

const programs = [
  {
    title: "Operator screening",
    body: "Bring one waste pile and a sampling decision. Discuss a desktop review of the material, the processing history and the evidence you still need.",
    link: "/operators",
    action: "Discuss a screening pilot",
  },
  {
    title: "MotherLode Marketplace",
    body: "Introduce a claim, mineral rights or a lot of material. Buyers and brokers can bring an existing listing for a review of the records behind it.",
    link: "/marketplace",
    action: "Explore the marketplace",
  },
  {
    title: "Processor sourcing",
    body: "Start with the elements you accept, impurity limits and minimum lot size. The team can review your specification and discuss what an operator would need to document.",
    link: "/sourcing",
    action: "Share a material specification",
  },
  {
    title: "Research and federal programs",
    body: "Explore public research opportunities and the evidence a project team would need to test whether a material warrants a recovery trial.",
    link: "/compliance#federal",
    action: "Read the program notes",
  },
];

const team = [
  {
    name: "Larry Corey Strange",
    role: "Founder and Chief Technology Officer",
    bio: "Corey leads platform engineering for MotherLode CMI. He developed Adaptive Compound Intelligence, founded AppStudioPro and completed the University of Oxford Artificial Intelligence Programme. He serves as Chief AI Officer and CTO of Encore Services LLC.",
  },
  {
    name: "Douglas B. Chrisey, Ph.D.",
    role: "Scientific Advisor",
    bio: "Doug holds the Jung Chair of Materials Engineering at Tulane University. A former head of laser processing at the U.S. Naval Research Laboratory, he brings materials science and experimental design to CMI’s recovery research.",
    link: "https://sse.tulane.edu/douglas-b-chrisey-phd",
    action: "Tulane faculty profile",
  },
  {
    name: "Riley McAllister",
    role: "Co-Founder, MLCMI Systems Director and Inventor",
    bio: "Riley is a general mine foreman and health and safety director at the Cross and Caribou mines near Nederland, Colorado. He brings an operator’s perspective to historical workings, site access and field verification.",
  },
  {
    name: "John Kennedy",
    role: "General Operations Manager",
    bio: "John coordinates operations across MotherLode CMI.",
  },
];

const capabilities = [
  ["history", "Mine history", "Try the record check", "/validation"],
  ["terrain", "3D terrain", `Explore ${MINES.length} records`, "/demo"],
  ["layers", "Field samples", "Compare depths", "#measurements"],
  ["sample", "Tailings recovery", "Model a scenario", "/recovery#economics"],
] as const;
const icons = ["pick", "market", "plant", "globe"] as const;

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className={styles.main}>
        <div className={styles.signature}>
          <a href="/disclosures#aci-patent">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <g fill="none" stroke="currentColor">
                <circle cx="18" cy="18" r="15.5" opacity=".55" />
                {[0, 60, 120, 180, 240, 300].map((angle) => (
                  <circle
                    key={angle}
                    cx="18"
                    cy="11"
                    r="7"
                    transform={`rotate(${angle} 18 18)`}
                  />
                ))}
                <circle cx="18" cy="18" r="7" />
              </g>
            </svg>
            <span>A Lucid Tech Labs exclusive</span>
            <b>
              ACI &nbsp;·&nbsp; U.S. Patent 12,839,131{" "}
              <Icon name="diagonal" size={14} />
            </b>
          </a>
        </div>
        <MineTablet />
        <nav
          className={styles.strip}
          id="platform"
          aria-label="Explore the platform"
        >
          <div>
            {capabilities.map(([icon, name, line, url]) => (
              <a href={url} key={name}>
                <Icon name={icon} size={33} />
                <span>
                  <b>{name}</b>
                  {line}
                </span>
                <Icon name="diagonal" size={16} />
              </a>
            ))}
          </div>
        </nav>

        <section id="records" className={styles.band}>
          <div className={styles.split}>
            <div className={styles.intro}>
              <p className={styles.label}>
                Mine history &nbsp; / &nbsp; Lamartine, Colorado
              </p>
              <h2>
                Did anyone already <em>process the pile?</em>
              </h2>
              <div className={styles.timeline}>
                <div>
                  <EvidenceBadge kind="Historical" /> <small>1951–52 · Mill record</small>
                  <p>{lamartineReview.finding}</p>
                  <a href={lamartineReview.sourceURL}>
                    USGS Bulletin 1032-B, p. 106{" "}
                    <Icon name="diagonal" size={15} />
                  </a>
                </div>
                <div>
                  <EvidenceBadge kind="Unverified" /> <small>Today</small>
                  <p>
                    What material remains, and who can authorize access? The
                    record alone can’t establish today’s grade or tonnage.
                  </p>
                </div>
              </div>
              <a className={styles.cta} href="/sample-report.pdf">
                <Icon name="document" /> Read the sample report{" "}
                <small>PDF</small>
              </a>
            </div>
            <HomeAtlas />
          </div>
          <div className={styles.evidenceGuide}>
            <h3>How to read the evidence</h3>
            <EvidenceKey />
          </div>
        </section>
        <section className={styles.band} id="measurements">
          <div className={styles.split}>
            <FieldSample>
              <div className={styles.intro}>
                <p className={styles.label}>
                  Field evidence &nbsp; / &nbsp; Ute–Ulay, Colorado
                </p>
                <h2>
                  Same location. <br />
                  <em>Different depths.</em>
                </h2>
                <p>
                  At Ute–Ulay, the sample from two to six feet contained nearly
                  eight times as much copper per kilogram as the sample above it.
                </p>
                <p>
                  These historical readings predate the 2013 blending and capping
                  work. They show why depth matters and why new testing would be
                  needed today.
                </p>
                <DepthLink className={styles.cta}>
                  Explore the depth profile <Icon name="arrow" />
                </DepthLink>
              </div>
            </FieldSample>
          </div>
        </section>
        <section id="programs" className={styles.band}>
          <div className={styles.shell}>
            <p className={styles.label}>Programs &amp; marketplace</p>
            <h2>
              Bring us <em>your question.</em>
            </h2>
            <div className={styles.programs}>
              {programs.map((program, i) => (
                <a href={program.link} key={program.title}>
                  <Icon name={icons[i]} size={28} />
                  <h3>{program.title}</h3>
                  <p>{program.body}</p>
                  <span>
                    {program.action} <Icon name="arrow" size={17} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section className={styles.band} id="team">
          <div className={styles.split}>
            <div>
              <p className={styles.label}>The team</p>
              <h2>
                Behind <em>MotherLode.</em>
              </h2>
            </div>
            <div className={styles.team}>
              {team.map((m) => (
                <details key={m.name}>
                  <summary>
                    <span>
                      {m.name}
                      <small>{m.role}</small>
                    </span>
                    <Icon name="plus" />
                  </summary>
                  <p>{m.bio}</p>
                  {m.link && (
                    <a href={m.link}>
                      {m.action} <Icon name="diagonal" size={15} />
                    </a>
                  )}
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className={styles.contact} id="contact">
          <div className={styles.shell}>
            <p className={styles.label}>Contact</p>
            <h2>
              Start with <em>one site.</em>
            </h2>
            <p>
              Tell us what you know about the material and what you’re trying to
              decide.
            </p>
            <div>
              <a href="/operators#intake" className={styles.cta}>
                Discuss a pilot <Icon name="arrow" />
              </a>
              <a href="mailto:info@webdesignpros365.com">
                info@webdesignpros365.com <Icon name="diagonal" size={16} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

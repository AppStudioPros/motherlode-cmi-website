import HomeAtlas from "@/components/atlas/HomeAtlas";
import { ACIBot } from "@/components/ACIBot";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import lamartineReview from "./demo/_data/lamartine-review.json";
import { MINES } from "./demo/_data/mines";
import styles from "./home.module.css";

const uteTable =
  "https://www.atsdr.cdc.gov/HAC/pha/UteUlayWasteRockSite/Ute-UlayMillsiteTailingsandWasteRock_HC%28final%29_07-27-2015_508.pdf#page=50";

const copperSamples = [
  { sample: "UU-2A", interval: "0–2 ft", copper: 92.1 },
  { sample: "UU-2B", interval: "2–6 ft", copper: 712 },
  { sample: "UU-2C", interval: "6–8 ft", copper: 283 },
];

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

export default function Home() {
  return (
    <main className="relative min-h-screen text-text">
      <ACIBot />
      <SiteHeader />

      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroInner}>
          <div className={styles.intro}>
            <p className={styles.kicker}>Critical minerals intelligence</p>
            <h1 id="home-title">Which historical mine sites deserve a closer look?</h1>
            <p className={styles.lead}>
              Explore {MINES.length} Colorado mine records. See what the historical documents show,
              where evidence is missing, and which questions a field team could test next.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href="/demo/depth?mode=depth">
                Explore the Ute–Ulay measurements <span aria-hidden="true">→</span>
              </a>
              <a className={styles.secondary} href="/operators#intake">Discuss a screening pilot</a>
            </div>
          </div>

          <figure className={styles.profile}>
            <figcaption>
              <p className={styles.kicker}>Ute–Ulay millsite · Colorado</p>
              <h2>Copper by sample depth</h2>
              <p>Historical environmental samples from borehole UU-2</p>
            </figcaption>
            <table className={styles.samples} aria-label="Copper concentration in selected soil samples">
              <thead>
                <tr><th scope="col">Sample</th><th scope="col">Depth</th><th scope="col">Copper (mg/kg)</th></tr>
              </thead>
              <tbody>
                {copperSamples.map(({ sample, interval, copper }) => (
                  <tr key={sample}>
                    <th scope="row">{sample}</th>
                    <td>{interval}</td>
                    <td>
                      <span className={styles.value}>{copper}</span>
                      <span className={styles.barTrack} aria-hidden="true">
                        <span style={{ width: `${(copper / 800) * 100}%` }} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.profileNote}>These samples predate the 2013 blending and capping of the waste material.</p>
            <a className={styles.textLink} href={uteTable}>Read the 2015 report, Table A1 <span aria-hidden="true">↗</span></a>
          </figure>
        </div>
      </section>

      <section id="platform" className={styles.section} aria-labelledby="atlas-title">
        <div className={styles.atlasGrid}>
          <div>
            <p className={styles.kicker}>Colorado mine atlas</p>
            <h2 id="atlas-title">What happened to the material?</h2>
            <p className={styles.copy}>
              {lamartineReview.finding} Before planning a new sample, an operator
              needs to identify what was moved and what material can still be located.
            </p>
            <div className={styles.sourceLinks}>
              <a className={styles.textLink} href="/sample-report.pdf">Read the Lamartine sample report (PDF) <span aria-hidden="true">↗</span></a>
              <a className={styles.textLink} href={lamartineReview.publicationURL}>View the USGS publication record <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className={styles.mapBlock}>
            <HomeAtlas />
            <a className={styles.textLink} href="/demo">Explore all {MINES.length} atlas records <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      <section id="programs" className={styles.band} aria-labelledby="programs-title">
        <div className={styles.section}>
          <p className={styles.kicker}>Programs</p>
          <h2 id="programs-title">Choose the question you need to answer.</h2>
          <div className={styles.programs}>
            {programs.map((program) => (
              <article key={program.title} className={styles.program}>
                <h3>{program.title}</h3>
                <p>{program.body}</p>
                <a className={styles.textLink} href={program.link}>{program.action} <span aria-hidden="true">→</span></a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="team" className={styles.section} aria-labelledby="team-title">
        <h2 id="team-title">The MotherLode CMI team</h2>
        <div className={styles.team}>
          {team.map((member) => (
            <article key={member.name}>
              <h3>{member.name}</h3>
              <p className={styles.role}>{member.role}</p>
              <p>{member.bio}</p>
              {member.link && <a className={styles.textLink} href={member.link}>{member.action} <span aria-hidden="true">↗</span></a>}
            </article>
          ))}
        </div>
      </section>

      <section id="contact" className={styles.band} aria-labelledby="contact-title">
        <div className={styles.section}>
          <p className={styles.kicker}>Contact</p>
          <h2 id="contact-title">Bring us a site or a research question.</h2>
          <p className={styles.copy}>Tell us which material you’re evaluating and what you need to decide.</p>
          <a className={styles.textLink} href="mailto:info@webdesignpros365.com">info@webdesignpros365.com <span aria-hidden="true">↗</span></a>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}

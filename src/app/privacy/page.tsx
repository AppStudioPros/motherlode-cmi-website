import { SiteHeader,SiteFooter } from "@/components/SiteChrome";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — MotherLode CMI",
  description: "Privacy policy for MotherLode CMI.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative min-h-screen text-text">

      <article className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-sm text-muted uppercase tracking-wider mb-4">Legal</p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Privacy Policy</h1>
        <p className="text-muted mb-12">Updated December 27, 2026</p>

        <Section title="1. Overview">
          <p>
            This Privacy Policy describes how Lucid Tech LLC (&quot;Lucid Tech,&quot; &quot;we,&quot; or &quot;us&quot;) collects, uses, and protects information in connection with the MotherLode CMI website and Services. We are committed to handling information responsibly and proportionately to the institutional and research context in which the Services are used.
          </p>
        </Section>

        <Section title="2. Information We Collect">
          <p>
            We collect the following categories of information:
          </p>
          <ul>
            <li>Information you provide directly (name, organization, email, role, and any messages or inquiries you submit)</li>
            <li>Information you enter in a public demo chat or operator pilot inquiry, including the selected mine or project information you share</li>
            <li>Information collected automatically when you visit the site (IP address, browser type, device information, referring URL, and pages viewed)</li>
            <li>Standard server logs maintained for security, performance, and abuse-prevention purposes</li>
          </ul>
        </Section>

        <Section title="3. How We Use Information">
          <p>
            We use the information to:
          </p>
          <ul>
            <li>Operate, maintain, and improve the Services</li>
            <li>Respond to inquiries and provide requested information</li>
            <li>Generate site and mine chat replies and summaries of selected demonstration records</li>
            <li>Detect, investigate, and prevent fraudulent, abusive, or unauthorized activity</li>
            <li>Comply with legal obligations and enforce our Terms of Service</li>
          </ul>
        </Section>

        <Section title="4. Information Sharing">
          <p>
            We do not sell personal information. We share information only with:
          </p>
          <ul>
            <li>Service providers used for hosting, analytics, chat responses, operator intake and email</li>
            <li>Authorized institutional partners with whom you have a legitimate engagement</li>
            <li>Authorities when required by law or to protect rights, safety, or property</li>
          </ul>
        </Section>

        <Section title="Custom ACI chat and operator inquiries" id="chat">
          <p>
            Lucid Tech Labs built the custom ACI assistant for MotherLode CMI. When you send a question, this site receives it with the current page, relevant demo selections and up to three recent chat exchanges. Suggested questions and common topics use prepared answers and public records.
          </p>
          <p>
            For open-ended questions we may send your question, those recent exchanges and relevant public page or demonstration details to Anthropic to generate a reply. A site briefing may also send selected mine fields to Anthropic. Chat does not automatically include your inquiry form, draft offers, shift messages or supervisor notes. Please use public information only.
          </p>
          <p>
            New conversation clears the visible chat and follow-up context in this page. It does not erase requests already processed.
          </p>
          <p>
            We store operator inquiry submissions in Supabase, including the contact and project details you enter, your IP address and browser information when available. If email notifications are enabled, Resend delivers those details to the team.
          </p>
        </Section>

        <Section title="5. Cookies and Analytics">
          <p>
            The site may use cookies and similar technologies to remember preferences, maintain sessions, and collect aggregated usage analytics. You can disable cookies in your browser, though some features may not function as intended.
          </p>
        </Section>

        <Section title="6. Data Security">
          <p>
            The Services are served over HTTPS with current TLS standards. The public Colorado demonstration can be explored without signing in. We maintain administrative, technical, and physical safeguards designed to protect information against unauthorized access, loss, or alteration. No system is perfectly secure; we make commercially reasonable efforts to protect information.
          </p>
        </Section>

        <Section title="7. Data Retention">
          <p>
            We retain information for as long as needed to provide the Services, comply with legal obligations, resolve disputes, and enforce agreements. When information is no longer required, we take reasonable steps to delete or anonymize it.
          </p>
        </Section>

        <Section title="8. Your Rights">
          <p>
            Depending on your jurisdiction, you may have rights to access, correct, delete, or limit our use of information about you. To exercise these rights, contact us at the email below. We will respond consistent with applicable law.
          </p>
        </Section>

        <Section title="9. International Use">
          <p>
            The Services are operated from the United States. By using the Services from outside the United States, you understand that information may be transferred to, stored in, and processed in the United States.
          </p>
        </Section>

        <Section title="10. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. The effective date at the top of this page reflects the most recent revision. Material changes will be reasonably communicated.
          </p>
        </Section>

        <Section title="11. Contact">
          <p>
            Privacy questions can be directed to <a href="mailto:info@webdesignpros365.com" className="text-gold hover:underline">info@webdesignpros365.com</a>.
          </p>
        </Section>
      </article>

    </main>
    <SiteFooter />
    </>
  );
}

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="mb-10">
      <h2 className="text-xl md:text-2xl font-bold tracking-tight mb-4 text-gold">{title}</h2>
      <div className="text-light text-base leading-relaxed space-y-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_a]:text-gold [&_a]:hover:underline">
        {children}
      </div>
    </section>
  );
}

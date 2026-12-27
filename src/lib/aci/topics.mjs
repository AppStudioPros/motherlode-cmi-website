// Public site guidance. Patterns take lowercase text with punctuation replaced by spaces.
// Keep specific intents before broader requests for a tour. Never send case notes here.
const caseLink = ["Open the command center", "/enterprise?lot=CB-18"];
const pilotLink = ["Discuss a screening pilot", "/operators#intake"];
const listingLink = ["Explore the Marketplace", "/marketplace#market-demo"];
const contactLink = ["Contact the team", "/#contact"];

export const topics = [
  {
    id: "day30",
    paths: ["/enterprise"],
    question: "What happens on day 30?",
    match:
      /\b(day (?:30|thirty)|(?:30|thirty) day|june? 4|decision log|record review|what did aci miss|(?:what|how) (?:did|does|can) (?:we|aci|you) learn|review (?:the )?outcomes?|after (?:a|one) month)\b/i,
    answer:
      "On day 30, compare ACI’s forecast, the supervisor’s plan and the simulated cost and delivery date. The supervisor can adopt, revise or defer the next step. Record review saves that response in the decision log for this tab. A pilot request still leaves the sale open.",
    link: caseLink,
  },
  {
    id: "crews",
    paths: ["/enterprise"],
    question: "Should I choose Cedar or Aspen?",
    match:
      /\b(cedar|aspen|(?:which|pick a|select a|choose a|switch|change|compare|choose between) crews?|crew (?:options|plans?|costs?|choice|budget|prices?)|override (?:the )?aci|deadline buffer)\b/i,
    answer:
      "In the demo, ACI recommends Cedar at $2,450, with a May 9 report. Aspen costs $400 more on the plan and targets May 8, two days before the buyer’s deadline. Choose Aspen if the extra day matters more, record why, then compare your budget with the simulated result on day 30.",
    link: caseLink,
  },
  {
    id: "gates",
    paths: ["/enterprise"],
    question: "Why is fieldwork on hold?",
    match:
      /\b(u ?12|safety (?:and )?access|safety checks?|site access confirmed|crew qualifications?|sign offs?|signoffs?|inspection overdue|overdue inspection|(?:equipment|vehicle) inspection|(?:fieldwork|dispatch|collection|sampling) (?:on hold|blocked|disabled|locked)|(?:clear|approve|unlock|start|simulate) (?:the )?(?:fieldwork|collection|dispatch)|(?:can t|cannot) (?:i |we )?(?:collect|dispatch))\b/i,
    answer:
      "Approving the crew only reserves a slot. In Safety & access, confirm Pad B access, crew qualifications and the U-12 inspection. Return to Command center to simulate collection. These checks are a walkthrough and grant no real field authorization.",
    link: caseLink,
  },
  {
    id: "buyer",
    paths: ["/enterprise", "/marketplace"],
    question: "What can the buyer see?",
    match:
      /\b(buyer (?:view|preview|see|know|receive|access|visibility|packet)|share (?:the |my )?(?:new |updated )?(?:assay|results?)|(?:hold|release|disclose) (?:the )?(?:assay|results?)|independent confirmation|what stays (?:internal|private)|who can see (?:the )?(?:new |updated )?(?:assay|lab results?|supervisor notes?))\b/i,
    answer:
      "Buyer view shows the lot status. The new assay appears only after the supervisor shares it for pilot review. Hold it for confirmation and the readings stay hidden from that view. Internal crew, cost and supervisor details stay off the buyer screen. The demo uses fictional records and has no real access controls.",
    link: caseLink,
  },
  {
    id: "privacy",
    paths: ["/privacy", "/terms", "/compliance"],
    question: "What can I safely share here?",
    match:
      /\b(privacy|(?:chat|my|your) (?:data|messages?|history)|what data does (?:this )?chat|private (?:maps?|information|records?|data|details?|files?)|personal (?:data|details|information)|confidential|sensitive|cookies?|(?:save|store|keep|delete|collect|sell|share|retain) (?:my |our )?(?:messages?|data|chats?|info|information|questions?|conversations?)|data (?:retention|deletion|protection)|what can i (?:safely )?share|safe to (?:upload|send|share))\b/i,
    answer:
      "Keep chat and first inquiries public or nonconfidential. Leave out private coordinates, ownership files, personal details and unpublished assays. Agree on who may review the records before sending them. The privacy policy explains processing, retention and how to request access or deletion.",
    link: ["Read the privacy policy", "/privacy"],
  },
  {
    id: "operations",
    paths: ["/enterprise"],
    question: "How do scheduling and messages work?",
    match:
      /\b(calendar|scheduling|schedule (?:a |the )?(?:crew|shift|worker)|work orders?|crew messages?|simulated messages?|shift (?:updates?|messages?)|send (?:a |real )?(?:texts?|sms|emails?)|texting|sms|notifications?|site portfolio|shift calendar|labor scheduling|manage (?:labor|crews|shifts|workers|sites)|multiple sites|chain of custody)\b/i,
    answer:
      "After crew approval, open Crew calendar for the shift, Messages for the crew and maintenance updates, and Laboratory for the sample trail. Site portfolio compares three sites. These are simulated records. No real texts, email, calendar invitations or work orders go out.",
    link: caseLink,
  },
  {
    id: "case",
    paths: ["/marketplace", "/enterprise"],
    question: "What happened at 7:42 AM?",
    match:
      /\b(7 ?42(?:am)?|enterprise|command cent(?:er|re)|copper basin|cb ?18|summit metals|highridge mining|pad [ab]|18 ?000 (?:short )?tons|three (?:issues|problems|conflicts)|buyer inquiry|why (?:re ?sample|re ?test) the lot)\b/i,
    answer:
      "At 7:42 AM, a fictional buyer asks for a current assay on 18,000 short tons of copper tailings. The old sample predates the move to Pad B, the Ridge crew is booked and a vehicle inspection is overdue. Open the case to compare crews, clear the checks and decide whether to share the result.",
    link: caseLink,
  },
  {
    id: "offers",
    paths: ["/marketplace"],
    question: "Can I try an offer?",
    match:
      /\b(bids?|bidding|(?:make|place|try|preview|submit|send|an|my|a real|buyer) (?:an? )?offers?|counter ?offers?|countered|conditional draft|silver peak|seller reply|negotiat(?:e|ion|ing))\b/i,
    answer:
      "The tablet only simulates bids. Select Silver Peak, open Offer and try $420,000. Preview the offer and simulate the seller’s reply to see a $440,000 counter. You can revise or save a conditional draft. No bid leaves the page.",
    link: listingLink,
  },
  {
    id: "list",
    paths: ["/marketplace"],
    question: "How do I list a claim or a lot?",
    match:
      /\b((?:sell|list|lease|buy|post|advertise|market|submit|add|purchase) (?:my |a |an |our |the )?(?:mining |mine |mineral |material |tailings |gold )?(?:claims?|rights|lots?|listings?|properties|property|tailings|mine|site|feedstock)|broker|seller introduction|listing review|real (?:listings?|inquir(?:y|ies))|claim for sale)\b/i,
    answer:
      "Use the inquiry links below the tablet. Sellers can describe the claim, rights or lot, the proposed terms and the samples tied to it. Buyers can send a public listing and the question that would change their offer. The team handles these inquiries directly. Use public details only.",
    link: ["Start a real inquiry", "/marketplace#inquiries"],
  },
  {
    id: "sourcing",
    paths: ["/sourcing", "/marketplace"],
    question: "What should a processor send?",
    match:
      /\b(sourcing|processors?|refiners?|refineries|feedstock (?:specs?|specifications?|requirements?|matching|lots?)|plant (?:accept|requirements?|specs?)|minimum lot|impurity limits?|payable elements?|source (?:a |some )?(?:material|feedstock)|processor match|compare requirements|find (?:a )?(?:plant|mill|feedstock))\b/i,
    answer:
      "Start with one public plant specification. Include material form, minimum lot and units, payable elements, grade and impurity limits, assay method and delivery window. With operator permission, the team can compare those requirements against a lot by hand. The plant decides whether to request a sample.",
    link: ["Share a plant specification", "/sourcing"],
  },
  {
    id: "marketplace",
    paths: ["/marketplace", "/"],
    question: "How does the Marketplace work?",
    match:
      /\b(market ?place|listings?|watch ?list|saved opportunities|save (?:a |an )?(?:lot|listing|opportunity)|north fork|mesa mill|map (?:pins|markers)|filter opportunities)\b/i,
    answer:
      "Choose a map pin or listing, then open Records to see what’s documented and Match to check requirements. Bookmark a listing to find it under Saved. All four examples are fictional. Copper Basin connects to the enterprise case, and the inquiry links below the tablet reach the team.",
    link: listingLink,
  },
  {
    id: "model",
    paths: ["/recovery"],
    question: "How does the recovery model work?",
    match:
      /\b(recovery (?:model|calculator|scenario|threshold|rate)|copper (?:scenario|calculator|price|recovery)|processing (?:economics|costs?)|break ?even|recovered value|cover processing|economics model|profitab(?:le|ility)|sliders?)\b/i,
    answer:
      "The example starts with 0.4% copper, or 4 kg per dry tonne. At 75% recovery and $10 per kg, that’s $30 of recovered copper against $24 of processing cost. At 60% recovery the two are equal. Move the sliders to test your assumptions. This example leaves other project costs out.",
    link: ["Try the recovery model", "/recovery#economics"],
  },
  {
    id: "history",
    paths: ["/recovery", "/demo", "/"],
    question: "Why revisit a closed mine?",
    match:
      /\b(mine history|historical records?|historical processing|mill records?|closure (?:reason|records?)|why (?:did|was|were|revisit).{0,32}\b(?:clos(?:e|ed)|shut)|closed mines?|old (?:mill|process|workings|mine)|modern (?:recovery|process|methods?)|then (?:vs|versus|and) now|what (?:has )?changed since)\b/i,
    answer:
      "Check what the mill targeted, how it separated the ore and where the waste went. A closure record may explain why work stopped. If the record is silent, leave the reason open. A different process might capture fine particles the mill missed, but a representative test is needed to show that.",
    link: ["Review a historical example", "/#records"],
  },
  {
    id: "testing",
    paths: ["/operators", "/recovery", "/demo/depth"],
    question: "Can CMI test my tailings?",
    match:
      /\b((?:test|analyze|analyse|sample|assay|process) (?:my |our |the |a |some )?(?:mine )?(?:tailings|pile|rock|ore|samples?|deposit|material)|(?:tailings|recovery|assay|lab|laboratory|metallurgical|field|sample) (?:testing|tests?|work|services?|analysis)|(?:provide|perform|run|do|offer) (?:lab |an? |the )?(?:testing|assays?|sampling)|how much (?:copper|metal|gold) (?:can|could)|recoverable metal|assay (?:vs|versus|and) recovery|(?:what is|what s) an assay)\b/i,
    answer:
      "CMI starts with a desktop review. Field sampling and laboratory work require a separate scope. An assay tells you how much metal a particular sample contains. A recovery test measures how much reaches a product under the tested conditions. You need representative material to apply either result to a pile.",
    link: ["Review the testing steps", "/recovery"],
  },
  {
    id: "pricing",
    paths: ["/operators", "/investor"],
    question: "How much does a pilot cost?",
    match:
      /\b(pricing|price list|quotes?|rates?|subscriptions?|pilot (?:price|cost|fees?)|how much (?:is|does|do|will|would)|what (?:does|will|would) .{0,30}cost|what (?:is|s|are) (?:the |your )?(?:price|fee|cost)|how (?:do you charge|is it priced)|is (?:it|this|the demo|cmi) free)\b/i,
    answer:
      "You can explore the public demo without signing in. The team agrees on the scope, fee and technical reviewer before an operator pilot starts. Field and lab work are separate. Ask for a quote for one material and one decision. The enterprise demo’s crew budgets are fictional.",
    link: pilotLink,
  },
  {
    id: "tailings",
    paths: ["/recovery", "/demo/depth"],
    question: "What are tailings?",
    match:
      /\b(tailings|waste rock|reprocess(?:ing)?|mine waste|tailing piles?|left (?:in|behind) (?:a |the )?(?:pile|mill)|what (?:is|does) (?:metal )?recovery)\b/i,
    answer:
      "Tailings are what remains after a mill processes ore. Waste rock is material set aside during mining. For either one, first identify the specific pile and its history. Then check whether dated samples still represent it, especially if crews moved or mixed the material.",
    link: ["Explore tailings and recovery", "/recovery"],
  },
  {
    id: "report",
    paths: ["/operators", "/demo", "/recovery"],
    question: "Can I see a sample report?",
    match:
      /\b(sample (?:site )?(?:review|report)|example report|report (?:example|pdf)|(?:download|see|read|show|view|get) (?:me )?(?:the |an? )?(?:site |records |screening )?report|pdf)\b/i,
    answer:
      "Open the public sample report to see how a records review separates what the sources establish from the questions a field team would still need to answer. Use it as an example of the format. A new site needs its own review.",
    link: ["Read the sample report (PDF)", "/sample-report.pdf"],
  },
  {
    id: "federal",
    paths: ["/compliance"],
    question: "Which federal programs are listed?",
    match:
      /\b(federal|doe|epa|grants?|research programs?|government programs?|funding (?:opportunities|notices?|programs?))\b/i,
    answer:
      "The program notes point to EPA research on critical minerals in waste and DOE examples of industrial recovery projects. Use the linked agency notices to check the applicant requirements, dates and evidence needed. A reference here doesn’t establish an open award or funding for CMI.",
    link: ["See the federal program notes", "/compliance#federal"],
  },
  {
    id: "terms",
    paths: ["/terms", "/privacy"],
    question: "May I reuse demo material?",
    match:
      /\b(terms of (?:service|use)|site terms|acceptable use|eligible to use|eligibility|who can use|minimum age|scrap(?:e|ing)|redistribut(?:e|ion)|reuse|copyright|screenshot|restricted (?:demo|materials?)|reproduce (?:the |this )?(?:site|demo))\b/i,
    answer:
      "The Colorado atlas, field case and sample report are public. The terms limit use of the site and require written permission for automated extraction. Restricted demos have separate confidentiality limits. Check the terms before copying or distributing material.",
    link: ["Read the terms", "/terms"],
  },
  {
    id: "patent",
    paths: ["/", "/disclosures", "/investor", "/terms"],
    question: "What is the ACI patent number?",
    match: /\b(patents?|patented|12839131|12 839 131)\b/i,
    answer:
      "U.S. Patent 12,839,131, Systems and methods for adaptive compound intelligence, issued December 22, 2026. It names Larry Corey Strange as inventor. The patent refers to ACI. Its claims define the scope, and separate MotherLode CMI filings are distinct.",
    link: ["See the ACI patent record", "/disclosures#aci-patent"],
  },
  {
    id: "capital",
    paths: ["/investor"],
    question: "What would $3M fund?",
    match:
      /\b(capital plan|use of (funds|capital)|capital budget|fundraising (range|target)|marketing budget|operating budget|minimum raise|round size|how much (capital|funding|(?:is cmi|are you) (?:raising|seeking))|[1-5] ?m(illion)? (fund|pay for|go toward|budget|plan))\b/i,
    answer:
      "CMI proposes one round of $3M–$5M. The $3M launch plan includes $1.5M for product and security, $450K for field and lab validation, $750K for marketing and sales, and $300K for operations and reserve. The $4M plan expands enterprise sales and the $5M plan adds another district. These are proposed budgets. No funds raised or sales are implied.",
    link: ["Explore the capital plan", "/investor#capital"],
  },
  {
    id: "disclosures",
    paths: ["/disclosures", "/terms", "/investor"],
    question: "What can I rely on in a demo?",
    match:
      /\b(disclosures?|disclaimer|limitations?|professional advice|rely on|guarantees?|endorsements?|affiliations?|representative records?|how (?:reliable|accurate)|(?:demo|atlas) (?:data|numbers|estimates) real)\b/i,
    answer:
      "The atlas contains representative records. A historical lab result applies to its own sample and date. Check the original source, units and material before making a field decision. Estimates, illustrations and projections need independent verification. The disclosures cover these limits, affiliations and intellectual property.",
    link: ["Read the disclosures", "/disclosures"],
  },
  {
    id: "investor",
    paths: ["/investor", "/disclosures"],
    question: "How do I ask an investment question?",
    match:
      /\b(invest(?:or|ors|ing|ment|ments)?|arr|revenue (?:model|streams?|projections?|forecast)|business model|valuation|equity|financial projections?|fundrais(?:e|ing)|raising (?:funds|capital)|buy shares?|securities)\b/i,
    answer:
      "The investor overview models annual operator and enterprise subscriptions using hypothetical prices and customer counts. It excludes one-time reviews and transaction fees. The examples don’t establish sales or returns. For ownership or financing questions, contact the team directly.",
    link: ["Review the business model", "/investor#business-model"],
  },
  {
    id: "proposal",
    paths: ["/scottsdale"],
    question: "Does a proposal confirm a partnership?",
    match:
      /\b(scottsdale|proposal|discussion draft|engagement structures?|partner(?:ship|ships)?|signed agreement)\b/i,
    answer:
      "A discussion draft describes options. It doesn’t establish a signed agreement, endorsement or operating relationship. For a partnership inquiry, describe the material, what your organization could contribute and the first decision you’d want to test.",
    link: contactLink,
  },
  {
    id: "compliance",
    paths: ["/compliance", "/operators", "/disclosures"],
    question: "Who can authorize site access?",
    match:
      /\b(compliance|what (?:does|can) (?:cmi|mother ?lode(?: cmi)?) verify|permissions?|permits?|safety|safe to (?:go|enter|visit)|(?:enter|visit|access) (?:the |a |this )?(?:mine|site|property)|site access|land (?:rights|access|status)|authorizes? (?:site )?access|ownership (?:records?|status)|mineral rights|claim status|who owns (?:this |the |a )?(?:site|mine|claim)|share (?:site )?records)\b/i,
    answer:
      "A desktop review checks the source, date and sample behind a claim. Confirm who controls access, who holds the material rights and who can authorize records review. These can be different parties. A map pin or desktop review grants no entry or sampling rights. Resolve access and site safety with the responsible operator before any visit.",
    link: ["Review site permissions", "/compliance#records"],
  },
  {
    id: "evidence",
    paths: ["/operators", "/compliance", "/demo/depth"],
    question: "What records should I bring?",
    match:
      /\b(what (?:records|documents|evidence|information|details|data|maps|samples) (?:should|do|can|will|would|must|to|are needed)|what (?:do i|should i|can i) (?:send|submit|bring|prepare|include)|what do you need (?:from|for)|records (?:needed|required)|sample documentation|sampling depth|sample (?:date|location|interval)|representative sample|old assay)\b/i,
    answer:
      "Start with a general location, one pile or archived sample, who can authorize review and the decision you face. Mention any maps, mill history or assays you can use. For each reading, check the source, date, location, depth and units. Flag any later movement or mixing.",
    link: ["Check what to bring", "/operators"],
  },
  {
    id: "pilot",
    paths: ["/operators", "/", "/recovery"],
    question: "How do I request a screening pilot?",
    match:
      /\b(screening|pilots?|desktop (?:review|study|assessment)|operator (?:program|inquiry|intake|form)|worth sampling|should (?:i|we) sample|(?:submit|add|evaluate|review|screen) (?:my |our |a )?(?:mine|site|project|pile|property|lab reports?)|site review|i (?:own|operate|have) (?:a |an )?(?:mine|site|property|pile)|mine owner)\b/i,
    answer:
      "Use the operator inquiry for one waste-rock pile, tailings deposit or archived sample. Describe the decision you need to make and the records available. The proposed desktop pilot includes a site report and review call with a recommendation to sample, defer or stop. Field and lab work are separate.",
    link: pilotLink,
  },
  {
    id: "contact",
    paths: ["/", "/operators", "/investor", "/scottsdale"],
    question: "How can I reach a person?",
    match:
      /\b(contact|reach (?:a |the |your )?(?:person|human|team|someone|support|you|cmi)|get in touch|speak (?:with|to)|talk to|book (?:a )?(?:call|demo|meeting)|email (?:address|you|cmi|us)|phone number|customer support|request a demo|schedule (?:a )?(?:call|demo|meeting))\b/i,
    answer:
      "Email info@webdesignpros365.com with a short, nonconfidential question. For a screening discussion, use Discuss a pilot and identify one site, the material and the decision you’re trying to make. Sending a chat message here doesn’t submit an inquiry.",
    link: contactLink,
  },
  {
    id: "team",
    paths: ["/", "/investor"],
    question: "Who is on the MotherLode team?",
    match:
      /\b(our team|your team|the team|motherlode team|meet (?:the )?team|who (?:founded|runs|leads|built|created|is behind) (?:mother ?lode|cmi|this (?:company|platform))|founders?|co founders?|corey|chrisey|riley|mcallister|john kennedy|scientific advis[eo]r)\b/i,
    answer:
      "Larry Corey Strange is founder and CTO. Riley McAllister is co-founder, systems director and inventor. Douglas B. Chrisey, Ph.D., advises on materials science, and John Kennedy manages general operations. Open a name on the team page for the person’s background.",
    link: ["Meet the team", "/#team"],
  },
  {
    id: "atlas",
    paths: ["/demo", "/", "/demo/depth"],
    question: "How do I use the mine atlas?",
    match:
      /\b(atlas|3d (?:terrain|map|view)|(?:show me|explore|open) (?:the )?(?:map|mines?)|compare (?:two )?mines|source review|mine records?|golden nederland|colorado (?:map|mines?)|where (?:do|can) i (?:find|see|explore) (?:the )?(?:mines|map))\b/i,
    answer:
      "Open the atlas and select a marker in Colorado’s Golden–Nederland corridor. Explore the terrain, then open the mine record to check its history and supporting sources. Choose Compare mines to view a second record alongside it. Confirm location and access independently before planning fieldwork.",
    link: ["Open the mine atlas", "/demo"],
  },
  {
    id: "overview",
    paths: ["/", "/investor", "/scottsdale"],
    question: "What does MotherLode CMI do?",
    match:
      /\b(what (?:is|s|does) (?:mother ?lode(?: cmi)?|cmi|this (?:site|platform|company|app))|what (?:do|can) (?:you|cmi|mother ?lode) (?:do|offer|help with)|(?:tell me|learn) about (?:mother ?lode|cmi)|critical minerals intelligence|platform overview|how (?:does|do) (?:it|this|cmi|mother ?lode(?: cmi)?|you) work|what programs|what services do you offer)\b/i,
    answer:
      "CMI stands for Critical Minerals Intelligence. MotherLode CMI helps mine operators decide whether a specific pile merits testing. It connects mining history and processing records to sample evidence, then identifies what still needs verification. Explore the public examples, discuss a desktop pilot or compare a processor’s needs with an authorized lot.",
    link: ["Explore the programs", "/#programs"],
  },
  {
    id: "start",
    paths: ["/", "/demo"],
    question: "Where do I start?",
    match:
      /\b(where (?:do|should|can|would) (?:i|we) (?:start|begin)|how (?:do|can) (?:i|we) (?:get started|start|use (?:it|this))|getting started|get started|what should i ask|show me (?:around|examples|the demo|how to start)|walk me through (?:it|this|the demo)|(?:take|give me) a tour|(?:try|open|start) (?:the |a )?(?:demo|tablet)|how (?:does|to use) the tablet)\b/i,
    answer:
      "Start on the homepage tablet. Choose a mine, open History, then use Recovery to compare the original process with a modern option. In ACI review, decide what you’d check next and record your reasoning.",
    link: ["Explore the tablet", "/#demo"],
  },
];

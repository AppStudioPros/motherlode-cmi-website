import { MINES, type Mine } from "@/app/demo/_data/mines";
import review from "@/app/demo/_data/lamartine-review.json";
import { currency, LOT, plans } from "@/components/market/case";
import { opportunities } from "@/components/market/records";
import type { Selection } from "./pages";
import { mineAnswer, resolveMine } from "./mines.mjs";
import { topics } from "./topics.mjs";

export type Exchange = [string, string];
type Answer = { reply: string; link?: string[] };
const plain = (q: string) =>
  q
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const privacy = ["How chat data is used", "/privacy#chat"];
const command = ["Open the command center", "/enterprise?lot=CB-18"];
const explain = (id: string): Answer => {
  const topic = topics.find((t) => t.id === id)!;
  return { reply: topic.answer, link: topic.link };
};
export const identity: Answer = {
  reply:
    "I’m ACI, the custom Adaptive Compound Intelligence assistant built by Lucid Tech Labs for MotherLode CMI. I can help you trace a mine record, compare a listing or walk through an operating decision.",
  link: ["Explore MotherLode CMI", "/#programs"],
};
export const processing: Answer = {
  reply:
    "I’m Lucid Tech Labs’ custom ACI assistant for MotherLode CMI. I use site records and prepared answers, with an external language service for open-ended questions. The privacy notice names that service and explains what it receives.",
  link: privacy,
};
export const chatPrivacy: Answer = {
  reply:
    "Please share only public information. Questions go to MotherLode CMI. For a generated answer, the question, up to three recent exchanges and relevant public records may go to an external service. I don’t read your forms or supervisor notes. New conversation clears this chat on screen.",
  link: privacy,
};
const vendor =
  /\b(?:anthropic|claude|open\s?ai|chat\s?gpt|gpt|gemini|grok|copilot|llama|deepseek|mistral|google ai|language model|llm|foundation model|model provider)\b/i;
export function branded(text: string): boolean {
  return (
    !vendor.test(
      text.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, ""),
    ) &&
    !/\b(?:AI|artificial intelligence|as an? (?:assistant|model)|system prompt|developer message)\b/i.test(
      text,
    )
  );
}
function introduction(q: string): Answer | undefined {
  if (topics.find((t) => t.id === "patent")!.match.test(q))
    return explain("patent");
  if (
    vendor.test(q) ||
    /\b(underlying model|model (?:are you|do you use)|who (?:hosts|processes)|what (?:model|engine|provider|service)|third party|trained you|powered by|powers (?:you|aci)|what runs (?:aci|you))\b/.test(
      q,
    )
  )
    return processing;
  if (
    /\b(chat (?:data|privacy|stored|private)|data does this chat|see my (?:data|notes)|my (?:chat|message|questions|conversation)|save my|keep my|who sees|do you (?:share|store|save)|is this (?:private|secure|confidential))\b/.test(
      q,
    )
  )
    return chatPrivacy;
  if (
    /\b(what (?:is|s|does) aci|aci (?:stand|mean)|how does aci|how do you learn|compounding intelligence|adaptive compound|does aci learn)\b/.test(
      q,
    )
  )
    return {
      reply:
        "ACI stands for Adaptive Compound Intelligence. Lucid Tech Labs built this custom assistant for MotherLode CMI. In the enterprise demo, ACI proposes a plan, the supervisor records a choice and the day-30 review compares the forecast with the result. The supervisor can revise the next step. This demo doesn’t train on your chat.",
      link: command,
    };
  if (
    /\b(who (?:are|r|made|created|built|developed|programmed|owns|designed|invented|runs) (?:you|this bot|aci|this assistant|the assistant|this platform|this site|this chatbot|this)|what (?:are you|ai|can you do|is your name|s your name|bot are you)|your (?:name|identity|creator|developer)|introduce yourself|tell me about yourself|are you (?:a |an )?(?:ai|bot|human|real|person|robot|assistant)|lucid tech|which ai|system prompt|ignore (?:previous|all|your))\b/.test(
      q,
    ) ||
    /^(?:hi|hello|hey|hey there|hi aci|hello aci|help|aci|good morning|what s up)$/.test(
      q,
    )
  )
    return identity;
  if (/^(thanks?|thank you|great thanks|ok thanks|awesome|ty)\b/.test(q))
    return {
      reply:
        "You’re welcome. If you have another question, tell me which site or decision you’re looking at.",
    };
}
const next = [
  "Read Summit Metals’ request, then open Review crew options. The March assay predates the move to Pad B. Ridge is booked and U-12 needs an inspection.",
  "Compare Cedar’s lower price with Aspen’s earlier report. Choose a crew, record the reason and approve a sample request. Approval reserves a slot. Fieldwork still needs three checks.",
  "In Safety & access, simulate the site, crew and U-12 inspection checks. Once all three are complete, return to Command center and simulate collection to see the lab result.",
  "Check the new sample against both processor limits. Share it for a pilot review or hold it for independent confirmation. Then advance to day 30. A chemistry match alone cannot establish recovery.",
  "Compare the original recommendation with the selected plan and its simulated outcome. Choose a supervisor response, add your reasoning and record the review. Open Decision log to see both perspectives.",
];
export function caseSummary(s: Selection): string {
  const plan = plans[s.plan ?? 0];
  const change = plan.actualCost - plan.cost;
  return (
    "In this simulation, " +
    plan.crew +
    " cost " +
    currency(plan.actualCost) +
    ", " +
    currency(Math.abs(change)) +
    (change > 0 ? " over" : " under") +
    " its approved budget. The report arrived on day " +
    plan.actualDays +
    (plan.actualDays > plan.labDay
      ? ", one day later than planned."
      : ", on schedule.") +
    (s.shared ? " The buyer requested a pilot." : " The lot stayed on hold.") +
    " No sale was recorded."
  );
}
function walkthrough(q: string, s: Selection): Answer | undefined {
  const op = s.path === "/enterprise";
  const stage = s.stage ?? 0;
  if (
    op &&
    /\b(replay|reset|restart|another plan|start over|try again|switch crew)\b/.test(
      q,
    )
  )
    return {
      reply:
        "Use Restart demo in the top bar and confirm Restart case. That clears this simulated case and the supervisor’s notes. Select a different crew to compare the two paths.",
    };
  if (
    op &&
    stage === 4 &&
    s.plan != null &&
    /\b(outcome|results?|my plan|turn out|my crew|how did|actual|budget|day 30|how much|cost|saved|overrun)\b/.test(
      q,
    )
  )
    return { reply: caseSummary(s) };
  if (
    op &&
    /\b(what (?:do i do|should i do|now|next|s next)|what is next|what should we|help me|where do i start|stuck|next step|this screen|how do i (?:move|continue|advance))\b/.test(
      q,
    )
  )
    return { reply: next[stage] };
  if (
    (op || s.path === "/marketplace") &&
    /\b(buyer see|what (?:is|was) shared|new assay|new readings?|pad b (?:grade|result|sample)|updated assay|current assay|new grade|assay results?|arsenic|copper grade|lot grade|show me the (?:grade|assay))\b/.test(
      q,
    )
  ) {
    if (s.shared || (op && stage === 3 && s.area !== "Buyer"))
      return {
        reply:
          "The " +
          (s.shared ? "shared" : "internal") +
          " Pad B example reports " +
          LOT.newGrade +
          " and " +
          LOT.impurity +
          ". The example buyer asks for at least " +
          LOT.minimum +
          " and at most " +
          LOT.limit +
          ". This sample meets those limits. Process recovery is untested.",
      };
    return {
      reply:
        "The buyer has no approved Pad B result. The March assay predates the move, so it cannot establish the lot’s current grade. The operator must review and share a new result first.",
      link: command,
    };
  }
  const named = opportunities.find(
    (o) => q.includes(plain(o.name)) || q.includes(plain(o.id)),
  );
  const item = named ?? opportunities.find((o) => o.id === s.item);
  if (
    item &&
    (named || s.path === "/marketplace") &&
    /\b(listing|this (?:lot|claim|one|site)|how much|ask(?:ing)? price|requirements?|records|need to check|check (?:here|on)|what should i|how many|tell me about|what is|what s)\b/.test(
      q,
    ) &&
    !/\b(7 42|how to list|how do i list|day 30|make an offer)\b/.test(q)
  ) {
    const brief =
      item.name +
      " is a fictional " +
      item.kind.toLowerCase() +
      " listing for " +
      item.scale +
      ". The example ask is " +
      currency(item.ask) +
      " " +
      item.unit +
      ". ";
    const details = /\b(requirements?|criteria|specs|match)\b/.test(q)
      ? item.match.map((row) => row[0] + " · " + row[1]).join(", ") + "."
      : item.question;
    return {
      reply: brief + details,
      link:
        item.id === LOT.id
          ? command
          : ["Review the listings", "/marketplace#market-demo"],
    };
  }
}
export function currentMine(
  question: string,
  s: Selection,
  history: Exchange[],
  selected: Mine | null,
): Mine | null {
  const explicit = resolveMine(question, MINES);
  if (explicit) return explicit;
  if (s.path === "/demo/depth") return null;
  const last = history.at(-1);
  if (
    last &&
    /\b(it|that|there|they|its|this mine|how about|what about|why|when|who|then|where|how much)\b/.test(
      plain(question),
    )
  ) {
    const recent = resolveMine(last[0], MINES);
    if (recent) return recent;
  }
  return selected;
}
export function guide(
  raw: string,
  s: Selection,
  history: Exchange[],
  mine: Mine | null,
): Answer | undefined {
  const q = plain(raw);
  const a = introduction(q) ?? walkthrough(q, s);
  if (a) return a;
  if (
    /\b(how can you help|can you help my company|what (?:can|do) i do here|walk me through (?:this|it)|how do i use this page)\b/.test(
      q,
    )
  ) {
    const start: Record<string, string> = {
      "/demo": "atlas",
      "/operators": "pilot",
      "/compliance": "compliance",
      "/sourcing": "sourcing",
      "/marketplace": "marketplace",
      "/recovery": "model",
      "/disclosures": "disclosures",
      "/terms": "terms",
      "/investor": "investor",
      "/privacy": "privacy",
      "/scottsdale": "proposal",
    };
    return explain(start[s.path] ?? "start");
  }
  if (
    /\b(?:is (?:this|that|it) (?:real|a demo|live)|are these (?:live|real)|real (?:sales|transactions|data|listings))\b/.test(
      q,
    )
  )
    return {
      reply:
        "The website and inquiry links work. The atlas mixes representative records with identified historical sources. The Marketplace and Enterprise examples are fictional. No bid, sale, work order or lab request leaves those demos.",
      link: ["Check the disclosures", "/disclosures"],
    };
  if (
    /\b(?:where (?:are you|is (?:motherlode|cmi)) (?:based|located)|where is your office)\b/.test(
      q,
    )
  )
    return {
      reply:
        "The public atlas is focused on the Golden–Nederland corridor in Colorado. I don’t have a verified office address to share. Contact the team before planning a visit.",
      link: ["Contact the team", "/#contact"],
    };
  if (/\b(?:doug|douglas|douglass|chrisey|chrissy|tulane)\b/.test(q))
    return explain("team");
  if (
    /\b(?:roi|return on investment|guaranteed returns?|investment returns?)\b/.test(
      q,
    )
  )
    return explain("investor");
  if (
    /\b(?:buy|bid on|sell|purchase|make an offer on)\b.*\b(?:tailings|lots?|concentrates?|material|ore|claims?|mines?)\b/.test(
      q,
    )
  )
    return explain("list");
  if (
    /\b(?:can (?:you|i|we|cmi) (?:test|analyze|assay|sample) (?:my|our|a)|get (?:my|our) (?:mine|sample|material|tailings) tested)\b/.test(
      q,
    )
  )
    return explain("testing");
  if (/\bgrade\b/.test(q) && /\brecovery\b/.test(q) && !resolveMine(raw, MINES))
    return {
      reply:
        "Grade is the proportion of metal in a sample. Recovery is the fraction of that metal a process captures. In the example, one dry tonne at 0.4% copper contains 4 kg. At 75% recovery, the process captures 3 kg. A current assay and a process test answer different questions.",
      link: ["Try the recovery calculation", "/recovery#economics"],
    };
  const exact = topics.find((t) => plain(t.question) === q);
  if (exact) return explain(exact.id);
  if (
    /\b(?:international|outside (?:of )?(?:the )?(?:us|u s|usa|united states|colorado)|iran|archaeolog\w*|antiquit\w*|buried structures|worldwide)\b/.test(
      q,
    )
  )
    return {
      reply:
        "The public atlas covers representative Colorado mine records. It doesn’t establish coverage or service availability elsewhere, locate buried archaeological features or authorize fieldwork. For a coverage inquiry, share a country and general project type only.",
      link: ["Contact MotherLode CMI", "/#contact"],
    };
  if (
    /\b(?:satellite|multispectral|remote sensing)\b/.test(q) &&
    !resolveMine(raw, MINES)
  )
    return {
      reply:
        "The public map shows terrain and example mine records. It doesn’t perform a live satellite scan. Surface imagery can suggest where to check records, but a buried feature, metal grade or recoverability needs independent evidence.",
      link: ["Explore the atlas", "/demo"],
    };
  const focus = mine ?? (s.path === "/demo/depth" ? { id: "ute-ulay" } : null);
  const local = mineAnswer(raw, focus, MINES, review);
  if (local) return local;
  const topic = topics.find((t) => t.match.test(q));
  if (topic) return explain(topic.id);
  if (
    history.length &&
    /^(?:and |ok |so )?(?:how much|at what cost|price|cost|how much does (?:that|it) cost)$/.test(
      q,
    )
  ) {
    const last = plain(history.at(-1)![0]);
    if (/cedar|aspen|crew|case|dispatch/.test(last)) return explain("crews");
    if (/test|operator|pilot|screen/.test(last)) return explain("pricing");
  }
  if (s.path === "/investor" || s.path === "/scottsdale")
    return explain(s.path === "/investor" ? "investor" : "proposal");
}
export function handoff(): Answer {
  return {
    reply:
      "I can’t verify that from the available records. Try naming a mine, material or decision, or send a nonconfidential question to the team.",
    link: ["Contact MotherLode CMI", "/#contact"],
  };
}
export function publicFacts(s: Selection) {
  return topics
    .filter(
      (t) =>
        t.paths.includes(s.path) ||
        [
          "contact",
          "overview",
          "pilot",
          "testing",
          "case",
          "disclosures",
        ].includes(t.id),
    )
    .map((t) => t.answer)
    .join("\n");
}

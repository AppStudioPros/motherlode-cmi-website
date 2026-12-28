import { MINES, type Mine } from "@/app/demo/_data/mines";
import review from "@/app/demo/_data/lamartine-review.json";
import {
  currency,
  LOT,
  plans,
  publicLotStatus,
} from "@/components/market/case";
import { publicListing } from "@/components/market/publicListing";
import { opportunities } from "@/components/market/records";
import type { Selection } from "./pages";
import { caseAnswer, mineAnswer, resolveMine } from "./mines.mjs";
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

const assayQuestion =
  /\b(assays?|grades?|arsenic|copper content|copper concentration|impurities|impurity|pad b (?:result|sample)|new readings?|lab results?)\b/;
const buyerQuestion =
  /\b(buyer (?:see|view|know|receive|access|preview)|what (?:is|was) shared|was (?:the )?assay shared|what stays (?:internal|private))\b/;

function buyerBrief(s: Selection): string {
  const released = s.stage === 4 && s.shared === true;
  return [
    "Copper Basin (CB-18) · " +
      LOT.amount +
      " · " +
      publicLotStatus(s.stage ?? 0, released) +
      ".",
    released
      ? "The shared sample reports " +
        LOT.newGrade +
        " and " +
        LOT.impurity +
        "."
      : "The updated assay has not been shared.",
    "There is no sale agreement.",
  ].join(" ");
}

// Buyer preview only uses approved fields. Never use operator topics, earlier
// exchanges or free-form generation to decide what to disclose in this role.
export function buyerAnswer(raw: string, s: Selection): Answer {
  const q = plain(raw);
  const intro = introduction(q);
  if (intro === identity || intro === chatPrivacy || intro === processing)
    return intro;
  const limited =
    /\b(crew|costs?|budget|plan|spend|actual|variance|notes?|charges?|how much|aspen|cedar|price|who|paid)\b/.test(
      q,
    );
  return {
    reply: (limited ? "Operator details stay internal. " : "") + buyerBrief(s),
  };
}

const listingLink = ["Review the listings", "/marketplace#market-demo"];
function listingAnswer(q: string, s: Selection): Answer | undefined {
  const market = s.path === "/marketplace";
  const named = opportunities.find(
    (o) => q.includes(plain(o.name)) || q.includes(plain(o.id)),
  );
  if (!market && !named) return;
  const selected = opportunities.find((o) => o.id === s.item);
  const item = named ?? selected;
  const assay = assayQuestion.test(q);
  const offer =
    /\b(offers?|counter ?offers?|countered|conditional draft|bids?|seller reply)\b/.test(
      q,
    );
  const match =
    /\b(requirements?|criteria|specs|match|limits?|minimum lot)\b/.test(q);
  const alert = /\b7 ?42(?:am)?\b/.test(q);
  const brief =
    /\b(this (?:listing|lot|claim|one|site)|how much|ask(?:ing)? price|records|need to check|check (?:here|on)|what should i|how many|status|brief|pilot|next step|what (?:is|s) next|what now|sample|results?)\b/.test(
      q,
    );
  if (
    !named &&
    !assay &&
    !offer &&
    !match &&
    !alert &&
    !brief &&
    !buyerQuestion.test(q)
  )
    return;
  if (!item)
    return {
      reply:
        "Choose a listing on the map or clear the Saved filter to see its current evidence.",
      link: listingLink,
    };
  if (market && named && named.id !== selected?.id)
    return {
      reply:
        "Select " +
        named.name +
        " (" +
        named.id +
        ") on the map to check that listing’s current evidence.",
      link: listingLink,
    };
  if (!market && item.id === LOT.id) return; // Outside Marketplace there is no selected listing or public release signal.
  const snapshot = publicListing(item, s.stage, s.shared);
  const label = item.name + " (" + item.id + ")";
  if (offer && !assay)
    return {
      reply:
        label +
        " has an example ask of " +
        currency(item.ask) +
        " " +
        item.unit +
        ". Open Offer, preview a price and simulate the seller’s reply. The demo caps the reply at the asking price. No bid leaves this page.",
      link: listingLink,
    };
  if (alert && item.id === LOT.id)
    return {
      reply:
        "At 7:42 AM, Summit Metals requested a current assay for Copper Basin after the pile moved to Pad B. " +
        snapshot.comment,
      link: command,
    };
  const title = label + " · " + snapshot.status + ". ";
  if (assay || buyerQuestion.test(q)) {
    if (item.id === LOT.id)
      return {
        reply:
          title +
          (s.shared && s.stage === 4
            ? "The shared Pad B sample reports " +
              LOT.newGrade +
              " and " +
              LOT.impurity +
              ". "
            : "No new result is shared. The March assay predates the move to Pad B and cannot establish the current grade. ") +
          snapshot.comment,
        link: command,
      };
    return {
      reply:
        title +
        (item.id === "MM-04"
          ? "The feed assay is pending. No copper grade or impurity result is available. "
          : "This listing has no reported assay or grade. ") +
        snapshot.comment,
      link: listingLink,
    };
  }
  const details = match
    ? snapshot.match
        .map(
          ([label, target, recorded]) =>
            label + " · " + target + " (" + recorded + ")",
        )
        .join(", ") + ". "
    : item.scale +
      " at an example ask of " +
      currency(item.ask) +
      " " +
      item.unit +
      ". ";
  return {
    reply: title + details + snapshot.comment,
    link: item.id === LOT.id ? command : listingLink,
  };
}

function walkthrough(q: string, s: Selection): Answer | undefined {
  if (s.path !== "/enterprise") return listingAnswer(q, s);
  const stage = s.stage ?? 0;
  if (
    /\b(replay|reset|restart|another plan|start over|try again|switch crew)\b/.test(
      q,
    )
  )
    return {
      reply:
        "Use Restart demo in the top bar and confirm Restart case. That clears this simulated case and the supervisor’s notes. Select a different crew to compare the two paths.",
    };
  if (buyerQuestion.test(q)) return { reply: buyerBrief(s) };
  if (assayQuestion.test(q)) {
    if (stage < 3)
      return {
        reply: "The March assay predates the move to Pad B. " + next[stage],
      };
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
  }
  if (
    stage === 4 &&
    s.plan != null &&
    /\b(outcome|results?|my plan|turn out|my crew|how did|actual|budget|day 30|how much|cost|saved|overrun)\b/.test(
      q,
    )
  )
    return { reply: caseSummary(s) };
  if (
    /\b(what (?:do i do|should i do|now|next|s next)|what is next|what should we|help me|where do i start|stuck|next step|this screen|how do i (?:move|continue|advance))\b/.test(
      q,
    )
  )
    return { reply: next[stage] };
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
  if (s.path === "/enterprise" && s.area === "Buyer")
    return buyerAnswer(raw, s);
  const q = plain(raw);
  const intro = introduction(q);
  if (intro === chatPrivacy || intro === processing || intro === identity)
    return intro;
  // Resolve named mine questions before generic calculator, lot and program
  // prompts can substitute an unrelated assay or a simulated workflow.
  const a =
    caseAnswer(q, mine, MINES, s, history) ?? intro ?? walkthrough(q, s);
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
  if (s.path === "/enterprise" && s.area === "Buyer") return buyerBrief(s);
  if (s.path === "/marketplace") {
    const item = opportunities.find((o) => o.id === s.item);
    return item
      ? "Only use this fictional listing. The current status and comment supersede older file notes. Do not infer pending or unreleased results. " +
          JSON.stringify(publicListing(item, s.stage, s.shared))
      : "No listing is selected. Ask the visitor to select a listing.";
  }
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

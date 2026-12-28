// The public record and fictional exercise have different sources. Never pass
// Lantern Peak's numbers into a real mine answer or the generation reference.
import record from "../../app/demo/_data/caribou.json" with { type: "json" };
import lantern from "../../app/validation/lantern.json" with { type: "json" };

export const caribouName = /\bcarib(?:ou|u|oo)\b/;
const disclosure =
  /\b(s ?k ?(?:13|15) ?00|subpart ?1300|acrg|sec rating|exhibit 96)\b/;
const cross =
  /\b(srk|cross (?:mine|vein|ore|lab|test|flotation|database)|comstock|sooner lucky strike|consolidated caribou)\b/;
const exercise = /\b(lantern(?: peak)?|fictional (?:mine|numbers|inputs))\b/;
const replay =
  /\b(historical (?:replay|validation|benchmark)|blind (?:test|replay)|held out (?:test|case|records?)|holdout)\b/;
export function validationTopic(question) {
  const q = question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (
    caribouName.test(q) ||
    cross.test(q) ||
    disclosure.test(q) ||
    replay.test(q)
  )
    return "caribou";
  if (exercise.test(q)) return "fictional";
}

// Without a mine name, limit the current selection to mine-related questions.
// A visitor on the tablet can still ask about another program or a different mine.
export function validationFollowup(q) {
  if (
    /\b(this listing|my (?:mine|site|tailings)|what are tailings|recovery model|sample report|pilots?|contact|company|pricing|what does this do|measured samples|revisit a closed mine|which mines?|which sites?|compare mines|evidence (?:labels|key|classes|classifications)|who is riley|who built|what is aci|what does cmi do|buyer|enterprise|marketplace|investor|team|privacy)\b/.test(
      q,
    )
  )
    return false;
  return /\b(mine|site|here|there|it|its|they|that|this|current|today|now|sources?|records?|reports?|verified|verify|signed|assessments?|evidence|proven|real|next|riley|database|ledger|rows?|gaps?|reconcile|validate|validation|replay|test|results?|performance|accuracy|infill|channel|duplicate|conflict|omitted|missing|samples?|assays?|scores?|scoring|rating|rated|redig|rank|numbers?|84|slider|grades?|costs?|roi|economics?|profit\w*|worth|value|reserves?|resources?|gold|silver|metals?|bycatch|germanium|indium|bismuth|critical minerals?|pitchblende|uranium|how much|inventory|material|piles?|dumps?|tons?|tonnes?|tonnage|tailings?|waste|ore|stockpile|mill|backfill|movement|recovery|recover\w*|processing|flotation|cleaner|owner\w*|owns?|claims?|permissions?|access|safe|sale|lease|available|buy|location|pin|coordinates|gps|satellite|production|concentrate|clos\w*|shut|shutdown|history|timeline|1948|1953|1955|1986|1998|2011|2021|2022|2023|2024|2025|1300)\b/.test(
    q,
  );
}

const review = ["Review the historical evidence", "/validation#records"];
const practice = ["Try the record check", "/validation#compare"];
const pilot = ["See the proposed pilot", "/validation#pilot"];
const scenario = ["Open fictional Lantern Peak", "/validation#fictional"];
const answer = (reply, link = review) => ({ reply, link });
const boundary =
  "CMI has no verified current Caribou inventory, grade or recovery estimate.";

function fictional(q) {
  const name = lantern.name + " is fictional. ";
  if (/\b(slider|silver content|contained|how much silver|calculate)\b/.test(q))
    return answer(
      name +
        "Multiply the assumed short tons by the silver grade in troy ounces per short ton. The slider changes modeled silver content. The score stays fixed because it is scripted. Recovery and value remain unknown.",
      scenario,
    );
  if (
    /\b(germanium|indium|bismuth|targets?|bycatch|critical minerals?)\b/.test(q)
  )
    return answer(
      name +
        "The exercise assumes " +
        lantern.germanium.join("–") +
        " g/t of germanium and names indium and bismuth as possible targets. These are invented inputs. No field or lab measurements support them.",
      scenario,
    );
  if (
    /\b(tons?|tonnage|inventory|amount|grades?|silver|lead|zinc|score|how much|figures?|inputs?|numbers?)\b/.test(
      q,
    )
  )
    return answer(
      name +
        "Its scripted inputs are " +
        lantern.tons.toLocaleString("en-US") +
        " short tons, " +
        lantern.silver.join("–") +
        " troy oz of silver per short ton and " +
        lantern.leadZinc.join("–") +
        "% combined lead and zinc. The " +
        lantern.score +
        "/100 score is invented. None of these figures describe a real property.",
      scenario,
    );
  return answer(
    name +
      "It keeps the illustrative grades, tonnage, mineral targets and screening score separate from the public mine records. It has no atlas pin, real assays or verified inventory.",
    scenario,
  );
}

export function validationAnswer(q, topic, mine, timeline) {
  if (topic === "fictional") return fictional(q);
  if (
    /\b(owns?|ownership|owned|owners?|access|permissions?|claims?|asking price|sale|lease|buy|visit|enter|safe|safety|hazards?|operating|active)\b/.test(
      q,
    )
  )
    return answer(
      "Current ownership, claim status, operating status, availability, access and site conditions at Caribou remain unverified in CMI. Confirm authority and safety requirements separately before planning fieldwork.",
    );
  if (
    disclosure.test(q) ||
    /\b(1300|sec|8 ?k|signed|qualified person|certified|rating|rated|assessments?|2022|2023)\b/.test(
      q,
    )
  )
    return answer(
      "S-K 1300 governs mining disclosures. The SEC does not rate or certify mines under it. American Clean Resources Group (ACRG) reported completing the 2021 Consolidated Caribou assessment on August 30, 2023 and the 2022 assessment on June 1, 2024. CMI verified these announcements in two Forms 8-K. The signed reports remain unverified. Project resources do not establish reserves or a surface inventory.",
    );
  if (
    exercise.test(q) ||
    /\b(scores?|scored|scoring|redig|rank\w*|84|illustrative|modeled numbers)\b/.test(
      q,
    )
  )
    return answer(
      "Caribou has no CMI screening score. " +
        boundary +
        " The illustrative inputs and score belong only to the fictional Lantern Peak Mine exercise.",
      scenario,
    );
  if (/\b(bycatch|critical minerals?|germanium|indium|bismuth)\b/.test(q))
    return answer(
      "CMI has no verified critical-mineral targets for Caribou. A project resource estimate cannot identify these elements in a specific pile. A claim would need representative samples from a documented lot, lab methods, reporting limits and quality checks.",
    );
  if (/\b(pitchblende|uranium|1040 level)\b/.test(q))
    return answer(
      "USGS TEI 228 (1954) records a 1948 pitchblende discovery at Caribou’s 1040 level. That observation cannot establish a current uranium inventory.",
    );
  if (
    /\b(closure|close[ds]?|closing|shut|shutdown|stop\w*|abandoned|1955|1986|1998|reopen\w*)\b/.test(
      q,
    )
  )
    return answer(
      "Colorado recorded silver concentrate at Caribou in 1953. SRK reports a 1955 closure there. Its cause remains unresolved. The 1986 suspension linked to royalties and falling gold prices was at the separate Cross Mine. Later project inactivity after 1998 involved capital and mill access.",
    );
  if (/\b(sooner|lucky strike|50 tons?|backfill|shipment|mill run)\b/.test(q))
    return answer(
      "Colorado’s November 2024 inspection described a proposed mill run to produce about 50 tons of tailings for paste-backfill tests. CMI has no confirmation it happened. Check shipment tickets, test reports and sample IDs before counting any material.",
    );
  if (/\b(comstock|dumps?)\b/.test(q))
    return answer(
      "Colorado inspectors documented historical mine waste dumps in the Comstock area in July 2025. A waste dump is distinct from mill tailings. Quantity, grade, material movements and permission to sample remain unverified.",
    );
  if (
    /\b(pin|location|map|marker|portal|coordinates|gps|directions|where is|satellites?|imagery|terrain)\b/.test(
      q,
    )
  )
    return answer(
      "The Caribou marker near Nederland, Colorado, is approximate. No verified satellite scene, portal location, pile boundary or access permission comes with this record.",
      ["Open Caribou in the atlas", "/demo?pin=caribou&view=3d"],
    );
  if (
    /\b(riley|next|verify first|records needed|what do we need|what should we request)\b/.test(
      q,
    )
  )
    return answer(
      "Ask the authorized records custodian for the latest signed assessment and one dated, mapped lot. Identify waste rock, ore or tailings, trace any moves and match the lot to sample IDs and certificates. For a blind test, have a reviewer hold back the corrected file or later results. Keep private records out of chat.",
      pilot,
    );
  if (
    /\b(duplicates?|conflicts?|synthetic|omissions?|missing rows?|infill|channel|flag\w*|omitted|ledger|rows?|reconcile)\b/.test(
      q,
    )
  )
    return answer(
      "The replay uses synthetic rows. Check the original logs for gaps in infill and underground channel records. Flag a duplicate before counting it twice. If values conflict, keep both sources and request a review. Record your decision before revealing SRK’s published findings.",
      practice,
    );
  if (
    /\b(database|assay values|how many assays|4 600|7 486|4600|7486|92|what did srk find$|what did (?:it|they) find$)\b/.test(
      q,
    )
  ) {
    const { before, after } = record.assays;
    return answer(
      "SRK’s 2011 Cross Mine review (§12.1) found missing 1993–94 infill assays and underground channel samples. SRK expanded the database from " +
        before.toLocaleString("en-US") +
        " to " +
        after.toLocaleString("en-US") +
        " assay values, a net increase of " +
        (after - before).toLocaleString("en-US") +
        ". SRK verified 92% of the assay data. These are historical SRK results. CMI has no measured accuracy from this replay.",
      practice,
    );
  }
  if (
    replay.test(q) ||
    /\b(validate\w*|validation|performance|accuracy|proven|replay|blind|benchmark|results?|how does (?:this|it) work|gaps?)\b/.test(
      q,
    )
  )
    return answer(
      "CMI’s historical replay uses synthetic rows to practice a decision before revealing SRK’s published findings. It measures no CMI accuracy. For a real test, withhold the corrected file, record a manual baseline, ACI’s suggestion and the operator’s decision with reasons, then compare traceable matches, misses, false alarms and time. Test any revision on a fresh case.",
      /\b(replay|validation)\b/.test(q) ? practice : pilot,
    );
  if (
    /\b(cross|cleaner|rougher|flotation|14 1 9)\b/.test(q) &&
    /\b(test|grade|recovery|cleaner|rougher|flotation|14 1 9)\b/.test(q)
  )
    return answer(
      "In SRK’s 2011 Cross Mine laboratory test (Table 14.1.9), cleaning raised concentrate gold grade from 168.16 to 222.58 g/t while gold recovery fell from 90.9% to 63.8%. The team rejected that step. This test cannot predict recovery from present Caribou material.",
    );
  if (
    /\b(tailings?|waste|stockpiles?|piles?|inventory|material|tons?|tonnes?|tonnage|grades?|assays?|recover\w*|profit\w*|value|worth|roi|economics?|silver|gold|costs?|how much|process\w*)\b/.test(
      q,
    )
  )
    return answer(
      "In 2011, SRK reported no on-property tailings at the time and described a Caribou waste-rock area. Waste rock, stockpiled ore and mill tailings are different materials. " +
        boundary +
        " Verify a dated lot, its movement history and representative tests before estimating value.",
    );
  if (
    /\b(2011|srk|ni 43 101|cross|reserves?|resources?|technical report)\b/.test(
      q,
    )
  )
    return answer(
      "SRK’s August 29, 2011 NI 43-101 report estimated underground resources at the Cross Mine, effective February 8, 2011. Those historical resources establish neither reserves nor a current Caribou surface inventory. ACRG’s later S-K 1300 announcements cover the broader Consolidated Caribou Project.",
    );
  if (
    /\b(history|timeline|what happened|1948|1953|production|concentrate)\b/.test(
      q,
    )
  )
    return answer(timeline(mine));
  return answer(
    "Caribou near Nederland, Colorado, has a documented mining history. SRK’s 2011 report distinguished waste rock from mill tailings. " +
      boundary +
      " No screening score is assigned. Explore the validation review to see the records and what still needs checking.",
  );
}

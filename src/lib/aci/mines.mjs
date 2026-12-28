// The atlas is a demonstration. Keep historical evidence, field measurements
// and illustrative model inputs separate even if a visitor supplies a number.
import {
  caribouName,
  validationAnswer,
  validationFollowup,
  validationTopic,
} from "./validation.mjs";

const aliases = {
  argo: /\bargo\b/,
  phoenix: /\bphoenix\b/,
  lamartine: /\b(?:la ?martine|freeland)\b/,
  bobtail: /\bbob ?tail\b/,
  gloryhole: /\b(?:glory ?hole|patch mine)\b/,
  caribou: caribouName,
  cardinal: /\bcardinal\b/,
  comet: /\bcomet\b/,
  fivetwenty: /\b(?:five ?twenty|520 mine)\b/,
  russell: /\brussell(?: gulch)?\b/,
  barneymike: /\bbarney(?: ?mike)?\b/,
  alpsmine: /\balps(?:mine)?\b/,
};
const words = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function mentioned(q, mines) {
  return mines
    .filter((m) => aliases[m.id]?.test(q))
    .sort((a, b) => q.search(aliases[a.id]) - q.search(aliases[b.id]));
}

export function resolveMine(question, mines) {
  return mentioned(words(question), mines)[0] ?? null;
}

const atlas = ["Open the mine atlas", "/demo"];
const terrain = ["See the district map", "/#terrain"];
const history = ["Review the mill record", "/#records"];
const depth = ["Explore the three intervals", "/demo/depth?mode=depth"];
const card = (m) => [
  "Open " + m.name,
  "/demo?pin=" + encodeURIComponent(m.id) + "&view=3d",
];
const answer = (reply, link = atlas) => ({ reply, link });

function samples(q) {
  if (/\b(whole|entire|all the|representative|represent)\b/.test(q))
    return answer(
      "No. Three intervals in one borehole describe that location at the time of sampling. Copper varied from 92.1 to 712 mg/kg within the top eight feet. The 2013 blending and capping work also changed the material. The readings can’t establish a pile-wide grade.",
      depth,
    );
  if (/\b(source|report|published|table a1|reference)\b/.test(q))
    return answer(
      "The 2015 Ute–Ulay health consultation lists the UU-2 soil measurements in Appendix A, Table A1. Open a depth interval and choose Open Table A1 to see the study. Figure A3 maps the borehole separately from the millsite.",
      depth,
    );
  if (
    /\b(where|pin|location|map|marker|coordinates)\b/.test(q) &&
    !/\b(source|report|published|data|table)\b/.test(q)
  ) {
    return answer(
      "The Ute–Ulay pin marks the approximate center of the historic mill complex in Colorado. Figure A3 in the linked study maps borehole UU-2 separately.",
      ["View the surface record", "/demo/depth"],
    );
  }
  if (
    /\b(current|today|still|now|reserve|reserves|worth|valuable|economics|profit|profitable|recoverable|recover|2013)\b/.test(
      q,
    )
  ) {
    return answer(
      "The three Ute–Ulay samples predate the 2013 blending and capping work. The original depth profile can’t establish today’s copper content. An authorized study would need new representative samples and separate recovery tests to investigate value.",
      depth,
    );
  }
  return answer(
    "At Ute–Ulay, borehole UU-2 had 92.1 mg/kg of copper at 0–2 ft, 712 mg/kg at 2–6 ft and 283 mg/kg at 6–8 ft. The middle sample had about 7.7 times the copper concentration of the top one. Table A1 of the 2015 report documents these historical soil samples, taken before the 2013 blending and capping work.",
    depth,
  );
}

function lamartine(q, record) {
  const fact =
    record.finding +
    " " +
    record.sourceTitle +
    ", p. " +
    record.sourcePage +
    ".";
  if (
    /\b(map|pins?|where|coordinates|marker|location|terrain|district|portal|gps|directions)\b/.test(
      q,
    )
  )
    return answer(record.district + ". " + record.mapNote, terrain);
  if (
    /\b(sale|available|lease|asking price|listing|listed|buy|access|visit|claims?|ownership|owns?|owners?)\b/.test(
      q,
    )
  )
    return answer(
      "Ownership, sale or lease availability, claim status and access for Lamartine remain unverified. Confirm the property and responsible party before discussing terms or fieldwork.",
      history,
    );
  if (
    /\b(close|closed|closure|shut|shutdown|reopen|operate|operating)\b/.test(q)
  )
    return answer(
      fact + " That mill run doesn’t establish a final closure date or reason.",
      history,
    );
  if (/\b(satellites?|scene|imagery)\b/.test(q))
    return answer(
      "There is no verified satellite scene in the Lamartine review. " +
        record.mapNote,
      terrain,
    );
  if (/\b(verify|next|start|check|test|sample|sampling)\b/.test(q))
    return answer(fact + " " + record.nextStep, history);
  return answer(
    fact +
      " Current inventory, grades, ownership, access, recovery and value remain unverified.",
    history,
  );
}

// Read the same dated sources as the tablet. Never infer closure from the last event.
function timeline(m) {
  if (!m.history_events?.length)
    return (
      m.name +
      " has no verified operating timeline or closure account in this demo. " +
      m.close_reason
    );
  const events = m.history_events
    .map((e) => e.year + " · " + e.text + " (" + e.source + ")")
    .join(" ");
  return m.name + " — " + events + " " + m.close_reason;
}

function overview(m) {
  return (
    m.name +
    " is shown near " +
    m.town +
    ". The modeled example uses " +
    m.commodity_primary.toLowerCase() +
    " as the primary commodity and " +
    m.commodities_secondary.join(", ") +
    " as secondary." +
    (m.inventory_note
      ? " " + m.inventory_note
      : " These entries do not establish what remains today.")
  );
}

// A named case always wins over a default selection. Follow-ups use only
// the visitor's topic, never prior claims or figures as new evidence.
export function caseAnswer(question, mine, mines, scope = {}, history = []) {
  const q = words(question);
  const names = mentioned(q, mines);
  if (names.length && (names.length > 1 || names[0].id !== "caribou"))
    return null;
  let topic = validationTopic(q);
  if (!topic) {
    if (
      ["/enterprise", "/marketplace", "/demo/depth"].includes(scope.path) ||
      /\b(ute ?ulay|ulay|uu ?2[abc]?|borehole|lamartine)\b/.test(q) ||
      !validationFollowup(q)
    )
      return null;
    for (const [previous] of history.slice().reverse()) {
      const recent = words(previous);
      topic = validationTopic(recent);
      if (topic) break;
      if (resolveMine(recent, mines)) return null;
    }
    if (!topic && scope.path === "/validation")
      topic = scope.item === "fictional" ? "fictional" : "caribou";
    if (!topic && mine?.id === "caribou") topic = "caribou";
  }
  const record = mines.find((site) => site.id === "caribou");
  return topic && record ? validationAnswer(q, topic, record, timeline) : null;
}

export function mineAnswer(question, mine, mines, lamartineReview) {
  const q = words(question);
  const local = caseAnswer(q, mine, mines);
  if (local) return local;
  if (
    /\b(evidence (labels|key|classes|classifications)|what (is|does) (verified|unverified|modeled|historical)( mean)?)\b/.test(
      q,
    )
  )
    return answer(
      "Verified means a particular value matches the cited source. Historical describes a dated record. Modeled covers illustrative inputs, calculations and simulations. Unverified means the evidence is missing or unresolved. A verified historical value cannot establish current grade or access rights.",
    );
  const named = mentioned(q, mines);
  const m = named[0] ?? mine;
  if (
    !q ||
    /\b(marketplace|summit metals|copper basin|cb 18|7 42|day 30|aspen crew|cedar crew|highridge|mining company admin|enterprise|investor|privacy policy|company team|riley|who built|who created|who are you)\b/.test(
      q,
    )
  )
    return null;

  // The shared tablet can have a default selection even when the user
  // is asking about an entirely different program.
  if (
    !named.length &&
    /\b(fieldwork on hold|list a claim|revisit a closed mine|sample report|reuse demo|authorize site access|who runs|what are tailings|what is a claim|what is a tailing|recovery model|pilot|contact|demo offer|buyer|seller|email|call you|sign up|schedule|message|pricing|calendar|sourcing|assay services|team|what does cmi|what is cmi|what is aci|can (you|cmi) test|show me the sample report|my (site|mine|claim|tailings))\b/.test(
      q,
    )
  )
    return null;

  if (
    /\b(ute ?ulay|ulay|uu ?2[abc]?|borehole uu)\b/.test(q) ||
    (!named.length &&
      (/\b(copper by depth|copper at depth|depth profile|depth explorer|measured samples|soil samples|field measurements|field samples|samples by depth|sample depths|borehole|compare depths|which (mine|site) has (real|measured|published) (samples|measurements|data))\b/.test(
        q,
      ) ||
        (/\bcopper\b/.test(q) &&
          /\b(depth|depths|intervals?|feet|ft|mg kg)\b/.test(q)) ||
        (m?.id === "ute-ulay" &&
          /\b(copper|measurements?|profile|intervals?|depths?|source|sample[sd]?|whole|represent|entire|values|current|today|cap|2013|2015|pin|feet|ft|highest|deepest|first|middle|top|bottom)\b/.test(
            q,
          ))))
  )
    return samples(q);

  if (
    /\b(rotating|spinning|rotate|rotates)\b.*\b(map|terrain|district|globe)\b/.test(
      q,
    ) &&
    !named.length
  )
    return answer(
      "The rotating view shows the Freeland–Lamartine district. " +
        lamartineReview.mapNote,
      terrain,
    );

  if (
    !named.length &&
    /\b(list|which|what|name|show)\b.*\b(mines|mine records)\b/.test(q) &&
    /\b(all|names|include|in the atlas|in the demo|do you have|are available|are there|do you cover)\b/.test(
      q,
    )
  )
    return answer(
      "The atlas covers " +
        mines.length +
        " Colorado examples. " +
        mines.map((s) => s.name).join(", ") +
        ". Ute–Ulay is a separate sampling example.",
    );
  if (
    !named.length &&
    /\b(how many|which|list|what|show|all)\b.*\b(mines|mine records|sites in the atlas|sites are in|sites do you cover)\b/.test(
      q,
    ) &&
    !/\b(compare|silver|gold|copper|lithium|tungsten|lead|zinc|tellurium|highest|best|sale|grade|profitable|recovery)\b/.test(
      q,
    )
  )
    return answer(
      "The atlas covers " +
        mines.length +
        " representative Colorado Front Range records, including Caribou, Argo and Bobtail. Select a marker to review a site. Ute–Ulay is a separate historical sampling example.",
    );

  if (
    !named.length &&
    /\b(which|show|find|any|where|what|list)\b/.test(q) &&
    /\b(mines?|sites?|atlas|records?)\b/.test(q)
  ) {
    const metal = q.match(
      /\b(gold|silver|tungsten|lithium|lead|zinc|copper|tellurium)\b/,
    )?.[0];
    if (metal) {
      const hits = mines.filter(
        (site) =>
          site.evidence?.commodities !== "Historical" &&
          site.id !== "lamartine" &&
          site.id !== "caribou" &&
          [site.commodity_primary, ...site.commodities_secondary].some((s) =>
            words(s).split(" ").includes(metal),
          ),
      );
      if (hits.length)
        return answer(
          "The model lists " +
            metal +
            " among the commodities for " +
            hits.map((site) => site.name).join(", ") +
            ". These are leads for reviewing records. An assay is needed to establish present content.",
          hits.length === 1 ? card(hits[0]) : atlas,
        );
    }
  }

  if (
    (/\b(compare|comparison|overlap|double count)\b/.test(q) &&
      /\b(mines|sites|records|piles|them|two)\b/.test(q)) ||
    named.length > 1
  ) {
    const ids = named.map((s) => s.id);
    if (ids.includes("gloryhole") && ids.includes("bobtail"))
      return answer(
        "Bobtail’s illustrated inventory includes Glory Hole and Gregory material. Adding the two estimates could count the same material twice. Check the pile boundaries and measurement dates before combining them.",
        card(named[0]),
      );
    if (named.length === 2) {
      const caption = (site) => {
        if (site.id === "lamartine") return lamartineReview.finding;
        if (site.history_events?.length) return timeline(site);
        return (
          site.name +
          " is a " +
          site.commodity_primary.toLowerCase() +
          " example near " +
          site.town +
          ", with " +
          site.recovery_method_used.toLowerCase() +
          " in its historical scenario."
        );
      };
      return answer(
        named.map(caption).join(" ") +
          " Open the dossier and choose Compare mines to review the records side by side.",
        card(named[0]),
      );
    }
    return answer(
      "Select a record, open the mine dossier and choose Compare mines. Compare the operating periods and historic methods first. Verify inventory boundaries before combining estimates.",
      m && m.id !== "ute-ulay" ? card(m) : atlas,
    );
  }

  if (
    !named.length &&
    /\b(atlas|terrain|mine map|3d map|mine pins|contour lines|measure a b|show me (the )?map|open (the )?map)\b/.test(
      q,
    ) &&
    !/\b(grade|scores?|claim|owner)\b/.test(q)
  )
    return answer(
      "Choose a marker in the Colorado mine atlas to see its record. Tap the terrain for surface elevation, or select Measure A–B for a profile between two points. The vertical relief is exaggerated and the surface doesn’t show underground grades.",
    );

  if (m?.id === "caribou") return null;
  if (!m || m.id === "ute-ulay") {
    if (
      /\b(why did (it|the mine|that mine) close|when did it close|which mine should i start|tell me about this mine)\b/.test(
        q,
      )
    )
      return answer(
        "Which mine do you mean? Try Caribou, Argo or Bobtail. I can walk you through the historical record and what still needs verification.",
      );
    return null;
  }

  if (m.id === "lamartine")
    return named.length ||
      /\b(process|processed|milled|mill|closed?|closure|history|1951|dump|source|record|site|material|access|grade|inventory|score|tonnage|mine|ownership|owners?|owns?|claims?|sale|available|lease|asking price|listing|listed|buy|visit|pins?|coordinates|marker|portal|gps|directions|where|verify|remaining|recover|recovery|profit|value|methods?|modern|metals?|minerals?|worth|safe|date|test|sample|sampling|reopened|shutdown|location|satellites?|map|terrain|imagery|tonnes|proven)\b/.test(
        q,
      )
      ? lamartine(q, lamartineReview)
      : null;

  const say = (text) => answer(text, card(m));
  if (
    /\b(pin|pins|marker|location|portal|shaft location|coordinates|gps|directions|where is)\b/.test(
      q,
    )
  )
    return say(m.name + " · " + m.town + ". " + m.location_basis);
  if (
    /\b(owns?|ownership|owned|owners?|access|permissions?|claims?|available for sale|available|asking price|listing|listed|sale|lease|buy|visit|enter|safe|safety|hazards?|mercury)\b/.test(
      q,
    )
  )
    return say(
      "The " +
        m.name +
        " record does not verify current ownership, availability, access rights or conditions on site. Confirm authority with the operator and review current land and safety records before considering fieldwork.",
    );

  if (
    /\b(still (open|operating|active|running)|active today|operating now|currently operating|operation today)\b/.test(
      q,
    )
  )
    return say(
      "The historical record for " +
        m.name +
        " does not establish its current operating status. Check with the operator for an up-to-date record.",
    );

  if (
    /\b(close[ds]?|closing|closure|shut|shutdown|abandoned|stopped|reopen(ed)?|operated|operating period|timeline|history|what happened|1947|1948|1953|last production|historical records?|cave in|collapse|fatalities|production history|source|sources|documented|evidence|proof|production|concentrate)\b/.test(
      q,
    )
  )
    return say(timeline(m));

  if (
    /\b(process|processed|processes|processing|methods?|modern|then and now|then vs now|now vs then|recover(y|ed)?|extraction|flotation|leaching|milling|mill logs)\b/.test(
      q,
    )
  )
    return say(
      "For " +
        m.name +
        ", the demo models the historic process as “" +
        m.recovery_method_used +
        "” and suggests testing “" +
        m.modern_recovery_method +
        "”. Verify the mill logs first. An assay measures content. A recovery test measures what the process extracts.",
    );

  if (/\b(redig|score|scored|rating|ranked)\b/.test(q))
    return say(
      m.name +
        " has an illustrative screening score of " +
        m.redig_potential_score +
        "/100. This is a prompt for further review. It does not predict recovery, financial return or the probability of a discovery.",
    );

  if (
    /\b(profitable|profit|worth|value|price|economic|economics|viable|minable|mineable|reserves?|reopen it|remaining|inventory|assays?|tonnage|tons|grades?|tailings|left|how much|estimates?)\b/.test(
      q,
    )
  )
    return say(
      "The " +
        m.name +
        " demo uses illustrative grade and volume inputs. " +
        (m.inventory_note ||
          "There is no verified current inventory in this record.") +
        " Assessing value would require representative assays, recoverability tests and costs.",
    );

  if (
    /\b(bycatch|critical minerals?|germanium|indium|bismuth|spodumene)\b/.test(
      q,
    )
  ) {
    const targets = m.critical_minerals_bycatch?.map((s) => s.split(" (")[0]);
    return say(
      targets?.length
        ? "The " +
            m.name +
            " example flags " +
            targets.join(", ") +
            " for investigation. These are illustrative targets. Only testing representative material could establish whether they are present."
        : "The " +
            m.name +
            " example doesn’t include a bycatch prediction. Its absence does not rule out other minerals.",
    );
  }

  if (
    /\b(satellites?|imagery|multispectral|sentinel|surface signature)\b/.test(q)
  )
    return say(
      "The " +
        m.name +
        " demo does not include an underlying satellite scene. A surface observation alone cannot establish buried material, grade or recoverability.",
    );

  if (/\b(geology|geological|formation|host rock)\b/.test(q))
    return say(
      "The model assumes this geological setting for " +
        m.name +
        " — " +
        m.geological_formation +
        ". Check it against local mapping before drawing conclusions about the material.",
    );

  if (
    /\b(verify|next steps?|what should i|what should we|first step|how to start)\b/.test(
      q,
    )
  )
    return say(
      "For " +
        m.name +
        ", start with dated operating and process records. Trace the material to a present inventory, check for overlapping piles and establish who can authorize access before designing tests.",
    );

  if (
    named.length ||
    /\b(this mine|selected mine|this site|mined|minerals|metals|commodit(y|ies)|located|where is (it|the mine|that mine)|location|what is here|what is there|what did they mine)\b/.test(
      q,
    )
  )
    return say(overview(m));
  return null;
}

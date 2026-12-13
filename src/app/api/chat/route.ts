import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getMine, MINES, type Mine } from "@/app/demo/_data/mines";
import lamartineReview from "@/app/demo/_data/lamartine-review.json";

const ASSISTANT = `You are ACI, the MotherLode CMI website assistant. This chat uses Anthropic to generate replies.
Answer briefly using the supplied context. Distinguish published measurements from historical descriptions, examples and estimates.
If the supplied information cannot answer the question, identify the missing evidence. Do not invent prices, assays, recovery results, funding, endorsements, site access or live database checks.`;

const HOMEPAGE = `On the homepage, help visitors choose between the public Colorado mine atlas (/demo), the Ute–Ulay historical sampling example (/demo/depth?mode=depth), and a screening pilot inquiry (/operators).
The atlas contains ${MINES.length} representative Colorado mine records. Ute–Ulay is a separate sourced example. A desktop screening pilot reviews one material and identifies what should be verified before fieldwork.
The sourcing page (/sourcing) takes processor inquiries about material specifications. Treat proposed services as plans. Direct commercial, investment and partnership questions to info@webdesignpros365.com.`;

function mineContext(mine: Mine) {
  if (mine.id === "lamartine") return lamartineReview;
  return {
    name: mine.name,
    town: mine.town,
    primary: mine.commodity_primary,
    secondary: mine.commodities_secondary,
    operational_period: mine.operational_period,
    production_volume: mine.production_volume,
    close_reason: mine.close_reason,
    claim_status: mine.claim_status,
    for_sale: mine.for_sale,
    listing_price: mine.listing_price,
    owner_type: mine.owner_type,
    mercury_risk: mine.mercury_risk,
    recovery_era: mine.recovery_method_used,
    recovery_modern: mine.modern_recovery_method,
    grade_estimate: [mine.estimated_remaining_grade_low, mine.estimated_remaining_grade_high],
    tailings_volume: mine.tailings_volume_estimate,
    geological: mine.geological_formation,
    satellite: mine.satellite_signature,
    redig_score: mine.redig_potential_score,
    critical_minerals_bycatch: mine.critical_minerals_bycatch,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (
    !body ||
    typeof body !== "object" ||
    !("mine_id" in body) ||
    typeof body.mine_id !== "string" ||
    !body.mine_id.trim()
  ) {
    return NextResponse.json({ error: "mine_id is required" }, { status: 400 });
  }
  if (
    !("message" in body) ||
    typeof body.message !== "string" ||
    !body.message.trim()
  ) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  const mineId = body.mine_id.trim();
  const mine = mineId === "HOMEPAGE" ? null : getMine(mineId);
  if (mineId !== "HOMEPAGE" && mine?.id !== mineId) {
    return NextResponse.json({ error: "Mine not found" }, { status: 404 });
  }

  const context = mine
    ? `Answer only about the selected site. The following record belongs to the public demonstration. Give the record's source or limitations when discussing a specific figure. Current land status, material availability and economics require independent verification. For Lamartine, use only the reconciled historical note and withhold disputed fields even if a visitor supplies a figure.\n${JSON.stringify(mineContext(mine))}`
    : HOMEPAGE;
  const unavailable = { reply: "[AI temporarily unavailable.] Please try again later." };
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json(unavailable);

  try {
    const client = new Anthropic({ apiKey });
    const result = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 350,
      system: `${ASSISTANT}\n\n${context}`,
      messages: [{ role: "user", content: body.message.trim() }],
    }, { signal: request.signal });
    const reply = result.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("").trim();
    return NextResponse.json(reply ? { reply } : unavailable);
  } catch {
    return NextResponse.json(unavailable);
  }
}

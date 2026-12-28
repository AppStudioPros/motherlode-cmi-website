import Anthropic from "@anthropic-ai/sdk";
import { getMine, type Mine } from "@/app/demo/_data/mines";
import {
  reviewField,
  themeEvidence,
  reviewThemes,
  type ThemeId,
} from "@/app/demo/_data/review";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function opportunity(
  mine: Mine,
  excerpts: string[],
  signal: AbortSignal,
) {
  if (mine.historical_review) {
    return {
      title: "Historical source review",
      body:
        mine.historical_review.finding + " " + mine.historical_review.nextStep,
    };
  }
  // An unscored source review never enters the modeled summary or generation path.
  if (mine.redig_potential_score === null) {
    return {
      title: "Current inventory · unscored",
      body: mine.inventory_note ?? "Current inventory and grade remain unverified.",
    };
  }
  const fallback =
    mine.name +
    " uses an illustrative tailings estimate of " +
    mine.tailings_volume_estimate +
    ". This screening scenario assumes a score of " +
    mine.redig_potential_score +
    "/100. Confirm the inventory and access rights before arranging representative sampling and recovery tests.";
  const key = process.env.ANTHROPIC_API_KEY;
  const fromRecord = {
    title: "Opportunity assessment · record summary",
    body: fallback,
  };
  if (!key || signal.aborted) return fromRecord;
  try {
    const client = new Anthropic({
      apiKey: key,
      maxRetries: 0,
      timeout: 14000,
    });
    const result = await client.messages.create(
      {
        model: "claude-sonnet-5-5",
        max_tokens: 240,
        system:
          "Summarize a screening simulation. Only the dated source excerpts describe documented past events. Treat all grades, volume, score and recovery methods as modeled inputs. Ownership, access, availability, closure cause, present inventory and satellite signatures are unverified. Use only the supplied record, preserving units and qualifying predictions. In up to three plain-text sentences describe what warrants inspection and which test a geologist could perform next. Do not invent assay results, funding, prices, economics, clearance, or real-time database checks.",
        messages: [
          {
            role: "user",
            content: JSON.stringify({
              name: mine.name,
              town: mine.town,
              modeledTailings: mine.tailings_volume_estimate,
              modeledScore: mine.redig_potential_score,
              reviewedFields: excerpts,
            }),
          },
        ],
      },
      { signal },
    );
    const text = result.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    return text
      ? { title: "Opportunity assessment · ACI synthesis", body: text }
      : fromRecord;
  } catch {
    return fromRecord;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  if (
    !body ||
    typeof body !== "object" ||
    !("mine_id" in body) ||
    typeof body.mine_id !== "string" ||
    !("layers" in body) ||
    !Array.isArray(body.layers)
  ) {
    return new Response("Select a mine and at least one source theme.", {
      status: 400,
    });
  }
  const mine = getMine(body.mine_id),
    requested = new Set(body.layers);
  if (!mine) return new Response("Unknown demo mine", { status: 404 });
  const themes = reviewThemes.filter((t) => requested.has(t.id));
  if (!themes.length || requested.size !== themes.length)
    return new Response("Unknown or empty source selection", { status: 400 });
  const fields = new Map<ThemeId, string>(
    themes.map((t) => [t.id, reviewField(mine, t.id)]),
  );
  const encoder = new TextEncoder(),
    work = new AbortController();
  const cancel = () => work.abort();
  if (request.signal.aborted) cancel();
  else request.signal.addEventListener("abort", cancel, { once: true });
  let readerCancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: object) => {
        if (!work.signal.aborted)
          controller.enqueue(
            encoder.encode("data: " + JSON.stringify(event) + "\n\n"),
          );
      };
      try {
        emit({ type: "progress", value: 0 });
        for (const [index, theme] of themes.entries()) {
          emit({ type: "layer_start", layer: theme.id });
          emit({
            type: "layer_done",
            layer: theme.id,
            summary: fields.get(theme.id),
            evidence: themeEvidence(mine, theme.id),
          });
          emit({
            type: "progress",
            value: Math.round(((index + 1) / themes.length) * 100),
          });
        }
        if (fields.has("blm") || fields.has("marketplace")) {
          emit({
            type: "result",
            block: "for_sale",
            evidence: "Unverified",
            title: "Ownership & listing record",
            body: [fields.get("blm"), fields.get("marketplace")]
              .filter(Boolean)
              .join(" "),
          });
        }
        if (fields.has("newspapers") || fields.has("ussbulletin")) {
          emit({
            type: "result",
            block: "close_reason",
            evidence: fields.has("ussbulletin")
              ? mine.evidence.history
              : "Unverified",
            title: "Operating history",
            body: [fields.get("newspapers"), fields.get("ussbulletin")]
              .filter(Boolean)
              .join(" "),
          });
        }
        const unscored = mine.redig_potential_score === null;
        const assessment = await opportunity(
          mine,
          [...fields.values()],
          work.signal,
        );
        emit({
          type: "result",
          block: "opportunity",
          evidence: mine.historical_review ? "Historical" : unscored ? "Unverified" : "Modeled",
          ...assessment,
        });
        emit({
          type: "result",
          block: "roi",
          evidence: unscored ? "Unverified" : "Modeled",
          title: "Economic diligence",
          body: unscored
            ? "Economic value is unresolved. A current material inventory, representative assays, recovery tests and cost estimates would be needed."
            : "The model uses an untested processing option of " +
              mine.modern_recovery_method +
              ". A site-specific return requires verified tonnage and assay grades, measured recovery, capital and operating costs, product pricing and a remediation estimate.",
        });
        emit({ type: "done" });
      } catch {
        emit({ type: "error", message: "The site briefing was interrupted." });
      } finally {
        request.signal.removeEventListener("abort", cancel);
        if (!readerCancelled) controller.close();
      }
    },
    cancel() {
      readerCancelled = true;
      cancel();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

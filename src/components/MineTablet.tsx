"use client";

import { useEffect, useRef, useState } from "react";
import { MINES, getMine, type Mine } from "@/app/demo/_data/mines";
import { loadGround, sampleGround, type Grid } from "./atlas/model";
import { drawMap } from "./atlas/draw";
import Icon from "./FieldIcons";
import { EvidenceBadge } from "./Evidence";
import s from "./MineTablet.module.css";

const views = [
  ["terrain", "Terrain"],
  ["history", "History"],
  ["sample", "Recovery"],
  ["aci", "ACI review"],
] as const;
const initialView = { turn: -0.53, zoom: 1, lines: true };
type View = typeof initialView;
type Control = { view: View; change: (v: View) => void };
function Terrain({
  mine,
  view,
  change,
  grid,
  failed,
  retry,
  history,
}: {
  mine: Mine;
  grid: Grid | null;
  failed: boolean;
  retry: () => void;
  history: () => void;
} & Control) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; turn: number } | null>(null);
  const { zoom, turn, lines } = view;
  useEffect(() => {
    const el = ref.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx || !grid) return;
    function paint() {
      if (!el || !ctx || !grid) return;
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(2, Math.max(1.4, devicePixelRatio));
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      ctx.setTransform(el.width / w, 0, 0, el.height / h, 0, 0);
      drawMap(
        ctx,
        w,
        h,
        {
          lat: mine.lat,
          lng: mine.lng,
          turn,
          span: ((grid.n - grid.s) * Math.min(0.616, (0.39 * w) / h)) / zoom,
          tilt: 1.01,
        },
        grid,
        [],
        true,
        lines,
        2.25,
        true,
      );
    }
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    return () => observer.disconnect();
  }, [grid, mine, zoom, turn, lines]);
  const zoomBy = (step: number) =>
    change({ ...view, zoom: Math.min(2, Math.max(0.75, zoom + step)) });
  return (
    <div className={s.terrain}>
      {grid ? (
        <>
          <canvas
            ref={ref}
            aria-label={
              mine.name +
              " relief. Drag or use left and right arrows to rotate, plus and minus to zoom."
            }
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight")
                change({
                  ...view,
                  turn: turn + (e.key === "ArrowLeft" ? -0.22 : 0.22),
                });
              else if (e.key === "+" || e.key === "=" || e.key === "-")
                zoomBy(e.key === "-" ? -0.25 : 0.25);
              else return;
              e.preventDefault();
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, turn };
            }}
            onPointerMove={(e) => {
              if (drag.current)
                change({
                  ...view,
                  turn:
                    drag.current.turn + (e.clientX - drag.current.x) * 0.011,
                });
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
          <span className={s.coords}>
            <EvidenceBadge kind={mine.evidence.location} />{" "}
            {mine.historical_review ? "District reference" : "Approximate pin"}
          </span>
          <button
            className={s.marker}
            onClick={history}
            aria-label={"Read history of " + mine.name}
          >
            <span>
              {mine.historical_review ? "Lamartine reference" : mine.name}
              <Icon name="next" size={13} />
            </span>
            <i />
          </button>
          <button
            className={s.north}
            title="Reset map view"
            aria-label="Reset map view"
            onClick={() => change(initialView)}
          >
            <span style={{ transform: "rotate(" + turn + "rad)" }}>
              N<Icon name="compass" size={18} />
            </span>
          </button>
          <div className={s.tools}>
            <button
              aria-label="Zoom in"
              disabled={zoom === 2}
              onClick={() => zoomBy(0.25)}
            >
              <Icon name="plus" />
            </button>
            <button
              aria-label="Zoom out"
              disabled={zoom === 0.75}
              onClick={() => zoomBy(-0.25)}
            >
              <Icon name="minus" />
            </button>
            <button
              aria-pressed={lines}
              aria-label="Contour lines"
              title="Contour lines"
              onClick={() => change({ ...view, lines: !lines })}
            >
              <Icon name="layers" size={17} />
            </button>
          </div>
          <span className={s.hint}>
            <Icon name="rotate" size={17} />
            Drag to rotate
            <span className={s.relief}> · Relief exaggerated</span>
          </span>
        </>
      ) : failed ? (
        <button className={s.reload} onClick={retry}>
          Terrain unavailable · Retry
        </button>
      ) : (
        <span className={s.reload}>Loading terrain…</span>
      )}
    </div>
  );
}

function SiteHistory({ mine, next }: { mine: Mine; next: () => void }) {
  const ref = mine.historical_review;
  return (
    <>
      <EvidenceBadge kind={mine.evidence.history} />
      <h3>{mine.name}</h3>
      {mine.id === "caribou" && (
        <a href="/validation">
          Trace the records and try the Cross Mine review →
        </a>
      )}
      {ref ? (
        <>
          <p>
            <strong>{ref.period}</strong> {ref.finding}
          </p>
          <a href={ref.sourceURL} target="_blank" rel="noreferrer">
            USGS Bulletin 1032-B, p. 106 ↗
          </a>
          <p>{ref.nextStep}</p>
        </>
      ) : mine.history_events ? (
        <>
          {mine.history_events.map((e) => (
            <div key={e.year}>
              <p>
                <strong>{e.year}</strong> {e.text}
              </p>
              <a href={e.url} target="_blank" rel="noreferrer">
                {e.source} ↗
              </a>
            </div>
          ))}
          <p>
            <EvidenceBadge kind="Unverified" /> {mine.close_reason}
          </p>
        </>
      ) : (
        <>
          <strong>Operating history needs a dated source.</strong>
          <p>{mine.close_reason}</p>
          <p>
            {mine.inventory_note ||
              "The map pin is approximate. Confirm the site identity, access rights and material location before planning fieldwork."}
          </p>
        </>
      )}
      <button onClick={next}>
        {mine.id === "caribou"
          ? "Check what remains"
          : "Compare recovery methods"}{" "}
        <Icon name="arrow" size={16} />
      </button>
    </>
  );
}

type Review = { decision: string; reason: string };
const choices = ["Request the records", "Pause the review"];
function ReviewPanel({
  mine,
  review,
  update,
}: {
  mine: Mine;
  review: Review;
  update: (value: Review) => void;
}) {
  const proposal = mine.historical_review
    ? "Locate inventory records after the 1951–52 mill run."
    : mine.id === "caribou"
      ? "Request a dated material map and movement records. Can the operator trace one lot to its source?"
      : "Verify the process records and trace the material to its present location.";
  return (
    <>
      <EvidenceBadge kind="Modeled" /> Simulation · this page only
      <h3>{mine.name}</h3>
      <p>
        <b>ACI suggestion</b> · {proposal}
      </p>
      {review.decision ? (
        <>
          <p>
            <b>Your call</b> · {review.decision}
            {review.reason.trim() && " — " + review.reason.trim()}
          </p>
          {mine.id === "caribou" ? (
            <>
              <p>
                <b>Pending</b> · No request was sent. No current inventory has
                been verified.
              </p>
              <p>
                <b>Next step</b> ·{" "}
                {review.decision === choices[0]
                  ? "Check lot identity and access authority before proposing any tests."
                  : "Reopen the review when a dated map and movement records are available."}
              </p>
              <a href="/validation">Try the historical record check →</a>
            </>
          ) : (
            <>
              <p>
                <b>Example outcome</b> ·{" "}
                {review.decision === choices[0]
                  ? "The operator finds a mill log but no map linking it to a specific pile."
                  : "No new documents arrive. The material remains unverified."}
              </p>
              <p>
                <b>Revised plan</b> ·{" "}
                {review.decision === choices[0]
                  ? "Look for a dated site plan before proposing tests."
                  : "Keep sampling on hold. Revisit when the operator can identify the material."}
              </p>
            </>
          )}
          <button onClick={() => update({ reason: "", decision: "" })}>
            <Icon name="reset" size={15} /> Try another decision
          </button>
        </>
      ) : (
        <>
          <label>
            What would you change, and why?
            <input
              maxLength={180}
              placeholder="Optional demo note"
              value={review.reason}
              onChange={(e) => update({ ...review, reason: e.target.value })}
            />
          </label>
          <div className={s.choices}>
            {choices.map((choice) => (
              <button
                key={choice}
                onClick={() => update({ ...review, decision: choice })}
              >
                {choice}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function MineTablet() {
  const [mine, select] = useState(getMine("caribou")!);
  const [tab, setTab] = useState(0),
    [expanded, expand] = useState(false);
  const [view, setView] = useState(initialView);
  const [source, setSource] = useState<{ mine: Mine; grid: Grid | null }>();
  const [tries, retry] = useState(0);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = source?.mine === mine ? source.grid : null;
  const level = grid ? sampleGround(grid, mine.lat, mine.lng) : null;
  const href = "/demo?pin=" + mine.id + "&view=3d";
  useEffect(() => {
    let active = true;
    loadGround(mine.id)
      .then((grid) => {
        if (active) setSource({ mine, grid });
      })
      .catch(() => {
        if (active) setSource({ mine, grid: null });
      });
    return () => {
      active = false;
    };
  }, [mine, tries]);
  const open = () => {
    expand(true);
    dialog.current?.showModal();
  };
  const goto = (pos: number) => {
    setTab(pos);
  };
  useEffect(() => {
    if (expanded)
      dialog.current
        ?.querySelector<HTMLButtonElement>('[aria-label="Close demo"]')
        ?.focus();
  }, [expanded]);
  function device(large: boolean) {
    return (
      <div className={s.frame}>
        <div className={s.screen}>
          <div className={s.bar}>
            <span className={s.app}>
              <img src="/cmi.webp" alt="" width="31" height="32" />
              <span>Mine Atlas</span>
            </span>
            <div className={s.select}>
              <Icon name="pin" size={16} />
              <span>{mine.name}</span>
              <Icon name="down" size={14} />
              <select
                aria-label="Choose a mine"
                value={mine.id}
                onChange={(e) => {
                  select(getMine(e.target.value)!);
                  setView(initialView);
                  setTab(0);
                }}
              >
                {MINES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              className={s.expand}
              aria-label={large ? "Close demo" : "Expand demo"}
              title={large ? "Close demo" : "Expand demo"}
              onClick={large ? () => dialog.current?.close() : open}
            >
              <Icon name={large ? "close" : "focus"} size={21} />
            </button>
          </div>
          <div className={s.content}>
            <div className={s.rail} role="group" aria-label="Mine views">
              {views.map(([icon, name], i) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => goto(i)}
                  aria-pressed={i === tab}
                >
                  <Icon name={icon} size={21} />
                  {name}
                </button>
              ))}
            </div>
            {tab === 0 ? (
              <Terrain
                mine={mine}
                view={view}
                grid={grid}
                change={setView}
                failed={source?.mine === mine && !grid}
                retry={() => {
                  setSource(undefined);
                  retry(tries + 1);
                }}
                history={() => goto(1)}
              />
            ) : (
              <div
                key={
                  mine.id + tab + (tab === 3 ? reviews[mine.id]?.decision : "")
                }
                className={s.read}
                tabIndex={0}
                role="region"
                aria-label={views[tab][1]}
              >
                {tab === 1 ? (
                  <SiteHistory mine={mine} next={() => goto(2)} />
                ) : tab === 2 && mine.id === "caribou" ? (
                  <>
                    <EvidenceBadge kind="Unverified" /> Present inventory
                    <h3>What material remains?</h3>
                    <p>{mine.inventory_note}</p>
                    <p>
                      Trace one lot and its movements before choosing a process.
                      A current assay and a recovery test answer different
                      questions.
                    </p>
                    <button onClick={() => goto(3)}>
                      Review with ACI <Icon name="arrow" size={16} />
                    </button>
                    <a href="/validation#fictional">
                      Model a fictional mine instead ↗
                    </a>
                  </>
                ) : tab === 2 ? (
                  <>
                    <EvidenceBadge kind="Modeled" /> Screening example ·
                    untested
                    <h3>Then and now</h3>
                    <p>
                      <b>
                        {mine.historical_review
                          ? "Documented process"
                          : "Assumed past process"}
                      </b>{" "}
                      · {mine.recovery_method_used}
                    </p>
                    <p>
                      <b>Option to investigate</b> ·{" "}
                      {mine.modern_recovery_method}
                    </p>
                    <p>
                      Verify the material first. Assays measure content. A
                      recovery test measures what a process can extract.
                    </p>
                    <button onClick={() => goto(3)}>
                      Review with ACI <Icon name="arrow" size={16} />
                    </button>
                    <a href="/recovery#economics">Try the copper scenario ↗</a>
                  </>
                ) : (
                  <ReviewPanel
                    mine={mine}
                    review={reviews[mine.id] || { decision: "", reason: "" }}
                    update={(value) =>
                      setReviews({ ...reviews, [mine.id]: value })
                    }
                  />
                )}
              </div>
            )}
          </div>
          <div className={s.status}>
            <div>
              <small>Location</small>
              {mine.town}
            </div>
            <div>
              <small>Map elevation</small>
              {level == null
                ? "—"
                : Math.round(level).toLocaleString("en-US") + " m"}
            </div>
            <div>
              <small>
                {mine.id === "caribou"
                  ? "Past output"
                  : mine.historical_review
                    ? "Record"
                    : "Metal in model"}
              </small>
              {mine.historical_review ? "Multiple" : mine.commodity_primary}
            </div>
            <a href={href}>
              Full atlas
              <Icon name="diagonal" size={15} />
            </a>
          </div>
        </div>
      </div>
    );
  }
  return (
    <section
      data-aci-mine={mine.id}
      data-aci-name={mine.name}
      id="demo"
      aria-label="Interactive mine demo"
      className={s.hero}
    >
      <div className={s.inner}>
        <div className={s.copy}>
          <p className={s.kicker}>Critical minerals intelligence</p>
          <h1>
            What mining
            <br />
            <em>left behind.</em>
          </h1>
          <p className={s.description}>
            Trace a mine’s history, compare recovery methods and decide which
            tailings deserve a closer look.
          </p>
          <div className={s.actions}>
            <button onClick={open}>
              <Icon name="play" size={17} />
              Launch demo
            </button>
            <a href="#platform">
              Explore platform
              <Icon name="down" size={17} />
            </a>
          </div>
        </div>
        <div className={s.device}>{!expanded && device(false)}</div>
      </div>
      <dialog
        data-aci-host="mine"
        className={s.dialog}
        ref={dialog}
        onClose={() => expand(false)}
        aria-label="Expanded mine demo"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        {expanded && device(true)}
      </dialog>
    </section>
  );
}

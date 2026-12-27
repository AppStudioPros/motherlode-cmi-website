"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/FieldIcons";
import {
  LOT,
  marketKey,
  assayShared,
  plans,
  currency,
  readCase,
  lotStatus,
  startCase,
} from "./case";
import { opportunities as items } from "./records";
import OpportunityMap from "./OpportunityMap";
import s from "./MarketTablet.module.css";

function Save({ active = false }: { active?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 4Q5 3 6 3H18Q19 3 19 4V21L12 16L5 21Z" />
    </svg>
  );
}
const tabs = ["Brief", "Records", "Match", "Offer"] as const;
const all = items.map((_, i) => i);
type Offer = { value: string; phase: "draft" | "sent" | "counter" | "agreed" };
export default function MarketTablet() {
  const [choice, choose] = useState(0),
    [expanded, expand] = useState(false),
    [tab, showTab] = useState(0);
  const [filter, setFilter] = useState(""),
    [saved, setSaved] = useState<number[]>([]),
    [watch, watchOnly] = useState(false);
  const [offers, setOffers] = useState<Record<number, Offer>>({});
  const [sc, setSc] = useState(startCase);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function sync() {
      setSc(readCase());
      try {
        const a = JSON.parse(sessionStorage.getItem(marketKey) || "[]");
        if (Array.isArray(a)) setSaved(all.filter((n) => a.includes(n)));
      } catch {}
    }
    sync();
    window.addEventListener("pageshow", sync);
    return () => window.removeEventListener("pageshow", sync);
  }, []);
  useEffect(() => {
    if (expanded)
      dialog.current
        ?.querySelector<HTMLButtonElement>('[aria-label="Close marketplace"]')
        ?.focus();
  }, [expanded]);
  const item = items[choice],
    hero = choice === 0,
    reviewed = hero && assayShared(sc);
  const status = hero
    ? lotStatus(sc)
    : ["", "Survey review", "Access pending", "Sample needed"][choice];
  const comment =
    hero && sc.step > 1
      ? sc.step === 2
        ? "A new sample was requested. The lot is on hold until current results are reviewed."
        : sc.step === 3
          ? "New assay received. The operator is reviewing it before release."
          : !reviewed
            ? "Additional evidence requested. The offer remains on hold."
            : "The buyer requested a pilot. Commercial terms are still open."
      : item.question;
  const visible = all.filter(
    (n) =>
      (!watch || saved.includes(n)) && (!filter || items[n].kind === filter),
  );
  const select = (n: number) => {
    choose(n);
    showTab(0);
  };
  function browse(kind: string, bookmarks: boolean) {
    setFilter(kind);
    watchOnly(bookmarks);
    const next = all.filter(
      (n) =>
        (!kind || items[n].kind === kind) && (!bookmarks || saved.includes(n)),
    );
    select(next.includes(choice) ? choice : (next[0] ?? 0));
  }
  function toggleSaved() {
    const next = saved.includes(choice)
      ? saved.filter((n) => n !== choice)
      : [...saved, choice];
    setSaved(next);
    if (watch && !next.includes(choice)) select(next[0] ?? 0);
    try {
      sessionStorage.setItem(marketKey, JSON.stringify(next));
    } catch {}
  }
  const open = () => {
    expand(true);
    dialog.current?.showModal();
  };
  const offer: Offer = offers[choice] ?? {
    value: String(item.counter),
    phase: "draft",
  };
  const update = (patch: Partial<Offer>) =>
    setOffers({ ...offers, [choice]: { ...offer, ...patch } });
  const proposed = Number(offer.value),
    ask = item.ask;
  const revised = proposed < ask ? Math.ceil((proposed + ask) / 2) : ask;
  const enterpriseURL = "/enterprise?lot=CB-18";
  const screen = (large: boolean) => (
    <div className={s.tablet}>
      <div className={s.screen}>
        <div className={s.top}>
          <div className={s.brand}>
            <img src="/cmi.webp" alt="" width="31" height="32" />
            <b>Marketplace</b>
            <span>Demo</span>
          </div>
          <div className={s.select}>
            <span>{filter || "All types"}</span>
            <Icon name="down" size={14} />
            <select
              aria-label="Filter opportunities"
              value={filter}
              onChange={(e) => browse(e.target.value, false)}
            >
              <option value="">All types</option>
              {items.map((o) => (
                <option key={o.id}>{o.kind}</option>
              ))}
            </select>
          </div>
          <button
            aria-pressed={watch}
            aria-label="Saved opportunities"
            className={s.watch}
            onClick={() => browse("", !watch)}
          >
            <Save active={watch} />
            <span>Saved</span> {saved.length}
          </button>
          <button
            aria-label={large ? "Close marketplace" : "Expand marketplace"}
            title={large ? "Close marketplace" : "Expand marketplace"}
            className={s.full}
            onClick={large ? () => dialog.current?.close() : open}
          >
            <Icon name={large ? "close" : "focus"} size={21} />
          </button>
        </div>
        {visible.length ? (
          <>
            <div className={s.board}>
              <div className={s.map}>
                <OpportunityMap
                  selected={choice}
                  onSelect={select}
                  options={items}
                  visible={visible}
                />
              </div>
              <div className={s.panel}>
                <div
                  className={s.tabs}
                  aria-label="Opportunity details"
                  role="group"
                >
                  {tabs.map((t, i) => (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={i === tab}
                      onClick={() => showTab(i)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <section
                  role="region"
                  aria-label="Listing details"
                  tabIndex={0}
                  key={choice + "-" + tab}
                  className={s.info}
                >
                  <div className={s.headline}>
                    <div>
                      <small>
                        {item.id} &nbsp;·&nbsp; {item.region}
                      </small>
                      <h2>{item.name}</h2>
                    </div>
                    <button
                      aria-pressed={saved.includes(choice)}
                      title="Watchlist"
                      aria-label={
                        saved.includes(choice)
                          ? "Remove " + item.name + " from saved"
                          : "Save " + item.name
                      }
                      onClick={toggleSaved}
                    >
                      <Save active={saved.includes(choice)} />
                    </button>
                  </div>
                  {tab === 0 ? (
                    <>
                      <div className={s.meta}>
                        {item.commodity} · {item.mode}
                      </div>
                      <strong className={s.size}>{item.scale}</strong>
                      <div className={s.note}>
                        <b>
                          <Icon name="aci" size={15} />
                          ACI · {status}
                        </b>
                        <p>{comment}</p>
                      </div>
                      {hero ? (
                        <a className={s.go} href={enterpriseURL}>
                          {sc.step === 0
                            ? "Open 7:42 AM case"
                            : sc.step === 4
                              ? "View day 30 results"
                              : "Resume case"}
                          <Icon name="arrow" size={16} />
                        </a>
                      ) : (
                        <button className={s.go} onClick={() => showTab(1)}>
                          Review records <Icon name="arrow" size={16} />
                        </button>
                      )}
                    </>
                  ) : tab === 1 ? (
                    <>
                      <p className={s.meta}>Shared by {item.party}</p>
                      {[
                        ...(reviewed
                          ? [
                              [
                                "Updated assay",
                                "May " + (5 + plans[sc.plan].actualDays),
                                LOT.newGrade +
                                  " · " +
                                  LOT.impurity +
                                  ". This sample is tied to Pad B. Process recovery is untested.",
                              ],
                            ]
                          : []),
                        ...item.files,
                      ].map(([label, date, desc], idx) => (
                        <details
                          key={label}
                          open={idx === 0}
                          className={s.record}
                        >
                          <summary>
                            <Icon name="document" size={15} />
                            {label} <small>{date}</small>
                          </summary>
                          <p>{desc}</p>
                        </details>
                      ))}
                      <button className={s.link} onClick={() => showTab(2)}>
                        Compare requirements <Icon name="arrow" size={15} />
                      </button>
                    </>
                  ) : tab === 2 ? (
                    <>
                      <p className={s.meta}>
                        {item.party} → {item.partner}
                      </p>
                      <dl>
                        {item.match.map(([label, requested, value], i) => (
                          <div key={label}>
                            <dt>
                              {label} · {requested}
                            </dt>
                            <dd>
                              {reviewed && i > 0
                                ? i === 1
                                  ? LOT.newGrade
                                  : LOT.impurity
                                : value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className={s.muted}>{comment}</p>
                      <button className={s.link} onClick={() => showTab(3)}>
                        Draft conditional terms <Icon name="arrow" size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <p className={s.meta}>
                        {item.terms} · {item.party}
                      </p>
                      <p className={s.price}>
                        Asking {currency(ask)} {item.unit}
                      </p>
                      <p className={s.muted}>{item.condition}</p>
                      {offer.phase === "draft" ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            update({ phase: "sent" });
                          }}
                        >
                          <label>
                            Your offer in USD {item.unit}
                            <input
                              required
                              type="number"
                              step="1"
                              min={1}
                              max={10000000}
                              value={offer.value}
                              onChange={(e) =>
                                update({ value: e.target.value })
                              }
                            />
                          </label>
                          <button className={s.go}>
                            Preview offer <Icon name="arrow" size={15} />
                          </button>
                        </form>
                      ) : (
                        <div aria-live="polite">
                          <p className={s.price}>
                            {currency(proposed)} offered · {item.unit}
                          </p>
                          {offer.phase === "sent" ? (
                            <button
                              className={s.go}
                              onClick={() => update({ phase: "counter" })}
                            >
                              Simulate seller reply
                            </button>
                          ) : (
                            <>
                              <p>
                                {proposed < ask
                                  ? "Seller countered at "
                                  : "Seller will consider "}
                                {currency(revised)} {item.unit}.
                              </p>
                              {offer.phase === "counter" ? (
                                <button
                                  className={s.go}
                                  onClick={() => update({ phase: "agreed" })}
                                >
                                  Save conditional draft
                                </button>
                              ) : (
                                <p className={s.muted}>
                                  Draft retained for this demo. Conditions still
                                  apply.
                                </p>
                              )}
                            </>
                          )}
                          <button
                            className={s.link}
                            onClick={() => update({ phase: "draft" })}
                          >
                            Revise offer
                          </button>
                        </div>
                      )}
                      <p className={s.disclaimer}>
                        Simulation only. No offer leaves this page.
                      </p>
                    </>
                  )}
                </section>
              </div>
            </div>
            <div
              className={s.list}
              role="group"
              aria-label="Choose an opportunity"
            >
              {visible.map((i) => (
                <button
                  key={items[i].id}
                  aria-pressed={choice === i}
                  onClick={() => select(i)}
                >
                  <span>0{i + 1}</span>
                  <div>
                    <b>{items[i].name}</b>
                    <small>{items[i].kind}</small>
                  </div>
                </button>
              ))}
              {visible.length !== items.length && (
                <button onClick={() => browse("", false)}>
                  Show all <Icon name="next" size={15} />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className={s.empty}>
            <Save />
            <h2>No saved opportunities yet</h2>
            <p>Select the bookmark beside a listing to save it in this tab.</p>
            <button className={s.go} onClick={() => browse("", false)}>
              Browse listings
            </button>
          </div>
        )}
      </div>
    </div>
  );
  return (
    <section data-aci-lot={item.id} data-aci-name={item.name} data-aci-release={reviewed ? "shared" : "private"} id="market-demo" className={s.hero}>
      <div className={s.inner}>
        <div className={s.copy}>
          <p className={s.label}>MotherLode Marketplace</p>
          <h1>
            From mine
            <br />
            <em>to market.</em>
          </h1>
          <p className={s.lead}>
            Explore claims, mineral rights and feedstock. See the records behind
            a deal before you make an offer.
          </p>
          <div className={s.ctas}>
            <button onClick={open}>
              <Icon name="focus" size={18} />
              Open marketplace
            </button>
            <a href="#inquiries">
              Start an inquiry <Icon name="down" size={16} />
            </a>
          </div>
          <p className={s.caption}>
            Interactive demo · All listings are fictional.
          </p>
        </div>
        <div className={s.device}>{!expanded && screen(false)}</div>
      </div>
      <dialog data-aci-host="market"
        aria-label="Expanded marketplace"
        ref={dialog}
        className={s.dialog}
        onClose={() => expand(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        {expanded && screen(true)}
      </dialog>
    </section>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { Brand } from "../SiteChrome";
import Icon from "../FieldIcons";
import { EvidenceBadge } from "../Evidence";
import {
  startCase,
  assayShared,
  gates,
  type CaseState,
  lotStatus,
  readCase,
  persistCase,
  steps,
  LOT,
} from "../market/case";
import { names, work, type Area, type Tools } from "./workflow";
import Portfolio from "./Portfolio";
import CaseFlow from "./CaseFlow";
import WorkAreas from "./WorkAreas";
import s from "./CommandCenter.module.css";

import { AreaIcon } from "./AreaIcon";
const groups: [string, Area[]][] = [
  ["Workspace", ["Case", "Portfolio", "Log"]],
  ["Operations", ["Calendar", "Safety", "Equipment", "Messages", "Lab"]],
  ["Marketplace", ["Buyer"]],
];
const stageTitles = [
  "A buyer needs a current assay",
  "Choose a sampling crew",
  "Coordinate the shift",
  "Review the new assay",
  "30-day ACI review",
];
export default function CommandCenter() {
  const [data, setData] = useState(startCase);
  const [area, setArea] = useState<Area>("Case");
  const [available, setAvailable] = useState(true);
  const [ready, setReady] = useState(false);
  const resetBox = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const step = data.step;
  const { day, time, hold, active, lab, final } = work(data);
  useEffect(() => {
    function sync() {
      setData(readCase());
      setReady(true);
    }
    sync();
    window.addEventListener("pageshow", sync);
    return () => window.removeEventListener("pageshow", sync);
  }, []);
  function patch(updates: Partial<CaseState>) {
    const next = { ...data, ...updates };
    setData(next);
    setAvailable(persistCase(next));
  }
  function go(next: Area) {
    setArea(next);
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function advance() {
    if (
      step >= 4 ||
      (step >= 2 &&
        (data.checks.length !== gates.length || !data.checks.every(Boolean))) ||
      (step === 3 && !["hold", "pilot"].includes(data.decision))
    )
      return;
    patch({ step: step + 1 });
    go("Case");
  }
  const reset = () => {
    setData(startCase);
    setAvailable(persistCase(startCase));
    resetBox.current?.close();
    go("Case");
  };
  const ctx: Tools = { data, patch, go, advance };
  const inCase = area === "Case";
  function navButton(k: Area) {
    return (
      <button
        key={k}
        type="button"
        aria-current={area === k ? "page" : undefined}
        onClick={() => go(k)}
      >
        <AreaIcon area={k} />
        {names[k]}
        {k === "Messages" && <span>{(active ? 4 : 1) + data.sent.length}</span>}
      </button>
    );
  }
  return (
    <div
      className={s.app}
      data-aci-stage={step}
      data-aci-area={area}
      data-aci-plan={area !== "Buyer" && step >= 2 ? data.plan : undefined}
      data-aci-release={assayShared(data) ? "shared" : "private"}
    >
      <header data-site-header className={s.header}>
        <Brand />
        <span className={s.product}>Enterprise</span>
        <div className={s.topTools}>
          <span className={s.demo}>Simulation</span>
          <a
            href="/marketplace"
            title="Marketplace"
            aria-label="Back to Marketplace"
          >
            <Icon name="market" size={17} />
            <span>Marketplace</span>
          </a>
          <button
            onClick={() => resetBox.current?.showModal()}
            aria-label="Restart demo"
          >
            <Icon name="reset" size={16} />
            <span>Restart demo</span>
          </button>
        </div>
      </header>
      <div className={s.workspace}>
        <aside className={s.rail}>
          <div className={s.org}>
            <i>
              <Icon name="terrain" size={21} />
            </i>
            <div>
              {LOT.owner}
              <small>3 operating sites</small>
            </div>
          </div>
          <nav aria-label="Enterprise workspace">
            {groups.map(([group, links]) => (
              <div key={group}>
                <p>{group}</p>
                {links.map(navButton)}
              </div>
            ))}
          </nav>
          <div className={s.operator}>
            <span>JD</span>
            <div>
              Jordan Diaz<small>Shift supervisor</small>
            </div>
          </div>
        </aside>
        <main className={s.main}>
          <div className={s.mobileNav}>
            <label>
              Workspace
              <select
                value={area}
                aria-label="Enterprise workspace"
                onChange={(e) => go(e.target.value as Area)}
              >
                {groups.flatMap(([, ks]) =>
                  ks.map((k) => (
                    <option key={k} value={k}>
                      {names[k]}
                    </option>
                  )),
                )}
              </select>
            </label>
            <span>Highridge Mining</span>
          </div>
          <div className={s.title}>
            <div>
              <p>
                <EvidenceBadge kind="Modeled" />{" "}
                {area === "Portfolio"
                  ? "Highridge Mining · Operations"
                  : "Copper Basin, CO  /  Lot CB-18"}
              </p>
              <h1 ref={top} tabIndex={-1}>
                {inCase ? "Command center" : names[area]}
              </h1>
            </div>
            <div className={s.clock}>
              <strong>{time}</strong>
              <span>{day} · MT</span>
            </div>
          </div>
          {!available && (
            <p role="status" className={s.notice}>
              Storage is unavailable. This demo will reset when you leave.
            </p>
          )}
          {inCase ? (
            <div className={s.tracker} aria-label="Case progress">
              {steps.map((label, i) => (
                <div
                  key={label}
                  aria-current={step === i ? "step" : undefined}
                  data-past={step > i}
                >
                  <i>{step > i ? <Icon name="check" size={14} /> : i + 1}</i>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          ) : (
            <button className={s.return} onClick={() => go("Case")}>
              <Icon name="back" size={16} />
              Return to case <b>{steps[step]}</b>
            </button>
          )}
          {!ready ? (
            <p className={s.notice}>Opening CB-18…</p>
          ) : inCase ? (
            <>
              <span className={s.sr} aria-live="polite">
                {stageTitles[step]}
              </span>
              <CaseFlow
                {...ctx}
                restart={() => resetBox.current?.showModal()}
              />
            </>
          ) : area === "Portfolio" ? (
            <Portfolio
              onOpenCase={() => go("Case")}
              phase={
                final
                  ? hold
                    ? "hold"
                    : "reviewed"
                  : lab
                    ? "cleared"
                    : active
                      ? "scheduled"
                      : "alert"
              }
            />
          ) : (
            <WorkAreas {...ctx} area={area} />
          )}
          <div className={s.foot}>
            <span>
              Fictional operations · No messages, orders or field assignments
              are sent.
            </span>
            <button onClick={() => go("Buyer")}>
              Buyer status · {lotStatus(data)}{" "}
              <Icon name="diagonal" size={14} />
            </button>
          </div>
        </main>
      </div>
      <dialog ref={resetBox} aria-label="Restart case" className={s.dialog}>
        <h2>Return to 7:42 AM?</h2>
        <p>
          This clears your crew choice, demo messages and review notes for CB-18
          in this tab. Saved Marketplace listings stay in place.
        </p>
        <div className={s.actions}>
          <button
            className={s.secondary}
            onClick={() => resetBox.current?.close()}
          >
            Cancel
          </button>
          <button className={s.primary} onClick={reset}>
            Restart case
          </button>
        </div>
      </dialog>
    </div>
  );
}

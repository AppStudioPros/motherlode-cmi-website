"use client";

import { useId, useState } from "react";
import Icon from "../FieldIcons";
import s from "./Portfolio.module.css";

const status = {
  alert: "Review needed",
  scheduled: "Sample pending",
  cleared: "Lab review",
  reviewed: "Pilot requested",
  hold: "On hold",
} as const;

type Props = {
  onOpenCase: () => void;
  phase: keyof typeof status;
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const format = new Intl.NumberFormat("en-US").format;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

// This closed reporting week is independent of the current CB-18 decision.
const sites = [
  {
    name: "Copper Basin",
    state: "CO",
    actual: [3120, 3380, 1780, 3010, 3630, 3390, 3030],
    plan: [3200, 3200, 3300, 3300, 3400, 3100, 2900],
    hours: [1, 0, 9, 2, 0, 0.5, 0.5],
    cost: 325000,
  },
  {
    name: "Silver Peak",
    state: "NV",
    actual: [2410, 2700, 2610, 2810, 2270, 2490, 2430],
    plan: [2500, 2600, 2500, 2700, 2600, 2300, 2300],
    hours: [0.5, 0.5, 0, 0, 3, 1, 1],
    cost: 295000,
  },
  {
    name: "North Fork",
    state: "UT",
    actual: [3710, 3960, 3510, 2420, 2790, 3730, 3520],
    plan: [3600, 3700, 3700, 3800, 3800, 3500, 3100],
    hours: [0, 0, 1.5, 8, 6, 0.5, 0.5],
    cost: 391000,
  },
].map((site) => ({
  ...site,
  total: sum(site.actual),
  target: sum(site.plan),
  down: sum(site.hours),
}));

const all = {
  total: sum(sites.map((site) => site.total)),
  cost: sum(sites.map((site) => site.cost)),
  down: sum(sites.map((site) => site.down)),
};

// Keep a common scale across sites. The seven columns double as touch targets.
const ticks = [4500, 3000, 1500, 0];
const y = (value: number) => 100 - (100 * value) / ticks[0];
function series(values: number[]) {
  return values.map((value, i) => i * 100 + 50 + "," + y(value)).join(" ");
}

function Production({ site }: { site: (typeof sites)[number] }) {
  const gradient = useId();
  const [picked, setPicked] = useState(
    site.hours.indexOf(Math.max(...site.hours)),
  );
  const [hover, setHover] = useState<number | null>(null);
  const day = hover ?? picked;
  const attainment = (100 * site.total) / site.target;
  const actual = series(site.actual);
  return (
    <section className={s.production} aria-label={site.name + " production"}>
      <div className={s.head}>
        <h3>{site.name}</h3>
        <span className={s.percent} data-met={site.total >= site.target}>
          {attainment.toFixed(1)}% of plan
        </span>
      </div>
      <p className={s.caption}>
        {format(site.total)} of {format(site.target)} short tons · Prior week
      </p>
      <div className={s.legend} aria-hidden="true">
        <span>Actual</span>
        <span>Plan</span>
      </div>
      <div
        className={s.plot}
        role="group"
        aria-label="Daily production in short tons. Select a day."
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((tick) => (
          <span
            key={tick}
            className={s.tick}
            style={{ top: y(tick) + "%" }}
            aria-hidden="true"
          >
            <span>{format(tick)}</span>
          </span>
        ))}
        <svg
          viewBox="0 0 700 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".27" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <polygon
            points={"50,100 " + actual + " 650,100"}
            fill={"url(#" + gradient + ")"}
          />
          <polyline
            points={series(site.plan)}
            fill="none"
            stroke="var(--ore)"
            strokeWidth="1.6"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
          />
          <polyline
            points={actual}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {days.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === picked}
            aria-label={
              label +
              ", " +
              format(site.actual[i]) +
              " of " +
              format(site.plan[i]) +
              " short tons, " +
              site.hours[i] +
              " hours of downtime"
            }
            data-active={day === i}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(null)}
            onClick={() => {
              setPicked(i);
              setHover(null);
            }}
          >
            <span className={s.track} aria-hidden="true">
              <i style={{ top: y(site.actual[i]) + "%" }} />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className={s.readout} aria-live="polite" aria-atomic="true">
        <strong>{days[day]}</strong>
        <span>
          Actual <b>{format(site.actual[day])}</b>
        </span>
        <span>
          Plan <b>{format(site.plan[day])}</b>
        </span>
        <span>
          Downtime <b>{site.hours[day]} h</b>
        </span>
      </div>
    </section>
  );
}

export default function Portfolio({ onOpenCase, phase }: Props) {
  const [selected, setSelected] = useState(0);
  return (
    <div className={s.panel}>
      <div className={s.layout}>
        <section className={s.sites} aria-label="Site comparison">
          <div className={s.head}>
            <h3>Site operations</h3>
            <span className={s.period}>Prior week</span>
          </div>
          <div className={s.labelRow} aria-hidden="true">
            <span>Site</span>
            <span>Short tons</span>
            <span>Op. cost</span>
            <span>Down</span>
          </div>
          <div
            role="group"
            aria-label="Select a site to see its daily production"
          >
            {sites.map((site, i) => (
              <button
                key={site.name}
                type="button"
                className={s.row}
                aria-pressed={selected === i}
                aria-label={
                  site.name +
                  ", " +
                  site.state +
                  ", " +
                  format(site.total) +
                  " short tons, $" +
                  format(site.cost) +
                  " operating cost, " +
                  site.down +
                  " hours downtime"
                }
                onClick={() => setSelected(i)}
              >
                <span>
                  {site.name}
                  <small>{site.state}</small>
                </span>
                <span>{format(site.total)}</span>
                <span>${format(site.cost)}</span>
                <span>{site.down} h</span>
              </button>
            ))}
          </div>
          <div className={s.total}>
            <span>All sites</span>
            <span>{format(all.total)}</span>
            <span>${format(all.cost)}</span>
            <span>{all.down} h</span>
          </div>
          <p className={s.note}>Operating costs exclude the CB-18 review.</p>
          <button type="button" className={s.case} onClick={onOpenCase}>
            <span>
              <b>CB-18 · Copper Basin</b>
              <span>{status[phase]}</span>
            </span>
            <span>Summit Metals · 18,000 short tons of copper tailings</span>
            <span>
              Open case <Icon name="arrow" size={15} />
            </span>
          </button>
        </section>
        <Production key={selected} site={sites[selected]} />
      </div>
    </div>
  );
}

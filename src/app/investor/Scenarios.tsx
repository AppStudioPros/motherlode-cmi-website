"use client";

import { useState } from "react";
import Icon from "@/components/FieldIcons";
import { capitalPlan, levels, products, recurring, uses } from "./model";
import s from "./investor.module.css";

const dollars = (amount: number) => "$" + amount.toLocaleString("en-US");

export function CapitalPlan() {
  const [index, select] = useState(0);
  const level = levels[index];
  const { allocation, total } = capitalPlan(index);
  return (
    <div className={s.planner}>
      <div
        role="group"
        aria-label="Illustrative total round size"
        className={s.options}
      >
        {levels.map((p, i) => (
          <button
            key={p.label}
            aria-label={`$${p.millions}M · ${p.label}`}
            aria-pressed={i === index}
            aria-controls="budget"
            onClick={() => select(i)}
          >
            <strong>${p.millions}M</strong>
            <span>{p.label}</span>
          </button>
        ))}
      </div>
      <div
        id="budget"
        className={s.budget}
        aria-live="polite"
        aria-atomic="true"
      >
        <div className={s.scope}>
          <div className={s.kicker}>
            ${level.millions}M plan &nbsp; / &nbsp; {level.label}
          </div>
          <h3>{level.title}</h3>
          <p>{level.work}</p>
          <div className={s.proof}>
            <strong>
              <Icon name="focus" size={18} /> Milestone to verify
            </strong>
            <p>{level.gate}</p>
          </div>
        </div>
        <div className={s.chart}>
          <div className={s.kicker}>Illustrative use of funds</div>
          <strong data-aci-avoid="">{dollars(total)}</strong>
          <div className={s.bar} aria-hidden="true">
            {allocation.map((amount, i) => (
              <span
                key={uses[i]}
                style={{ width: (100 * amount) / total + "%" }}
              />
            ))}
          </div>
          <dl>
            {uses.map((use, i) => (
              <div key={use}>
                <dt>{use}</dt>
                <dd data-aci-avoid="">{dollars(allocation[i])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

const initial = products.map((p) => p.initial);
export function SubscriptionModel() {
  const [counts, setCounts] = useState(initial);
  return (
    <div className={s.model}>
      <div className={s.kicker}>Illustrative annual recurring revenue</div>
      <div className={s.total}>
        <output aria-live="polite">{dollars(recurring(counts))}</output>
        <button onClick={() => setCounts(initial)}>
          <Icon name="reset" size={15} /> Reset
        </button>
      </div>
      {products.map((p, i) => (
        <label key={p.title} data-aci-avoid="">
          <span>
            {p.title}
            <b>{counts[i]}</b>
          </span>
          <input
            type="range"
            min="0"
            max={p.max}
            value={counts[i]}
            aria-label={p.title}
            onChange={(e) => {
              const next = counts.slice();
              next[i] = e.target.valueAsNumber;
              setCounts(next);
            }}
          />
          <small>
            {counts[i]} × {dollars(p.rate)} / year{" "}
            <b>{dollars(counts[i] * p.rate)}</b>
          </small>
        </label>
      ))}
      <p>
        Move the sliders to test a different customer mix. Prices and account
        counts are hypothetical. Each customer counts in one plan only.
      </p>
    </div>
  );
}

"use client";

import { useId, useState } from "react";
import { processingScreen, type CopperScenario } from "./recovery-math.mjs";
import { EvidenceBadge } from "./Evidence";
import s from "./RecoveryScenario.module.css";

const initial: CopperScenario = {
  grade: 0.4,
  recovery: 75,
  price: 10000,
  cost: 24,
};
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const numbers = new Intl.NumberFormat("en-US");
const controls = [
  {
    key: "grade",
    label: "Copper grade",
    min: 0.05,
    max: 1.5,
    step: 0.05,
    show: (v: number) => v.toFixed(2) + "%",
  },
  {
    key: "recovery",
    label: "Copper recovery",
    min: 0,
    max: 100,
    step: 5,
    show: (v: number) => v + "%",
  },
  {
    key: "price",
    label: "Copper price",
    min: 4000,
    max: 16000,
    step: 500,
    show: (v: number) => "$" + numbers.format(v) + " / t Cu",
  },
  {
    key: "cost",
    label: "Processing cost",
    min: 4,
    max: 80,
    step: 1,
    show: (v: number) => "$" + v + " / t feed",
  },
] as const;

export default function RecoveryScenario() {
  const [values, setValues] = useState(initial);
  const scope = useId();
  const { cost, recovery } = values;
  const { atFullRecovery, recoveredValue, difference, requiredRecovery } =
    processingScreen(values);
  const maxY = Math.ceil(Math.max(atFullRecovery, cost) / 10) * 10;
  const height = (value: number) => (value / maxY) * 100;
  const costY = 100 - height(cost);
  const fullY = 100 - height(atFullRecovery);
  const threshold =
    requiredRecovery === null
      ? "Out of reach"
      : numbers.format(Math.round(requiredRecovery * 10) / 10) + "%";
  const result =
    difference > 0
      ? "Above processing cost"
      : difference < 0
        ? "Below processing cost"
        : "At processing cost";

  return (
    <section className={s.model} aria-label="Illustrative copper scenario">
      <div className={s.header}>
        <div>
          <span className={s.metal} aria-hidden="true">
            Cu
          </span>
          <div>
            <h3>Illustrative copper scenario</h3>
            <p className={s.unit}>
              <EvidenceBadge kind="Modeled" />{" "}
              <span>USD per dry tonne of feed</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setValues(initial)}
          aria-label="Reset copper scenario"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 4v6h6M3 10a9 9 0 1 1 2.5 8.3" />
          </svg>
          Reset
        </button>
      </div>
      <div className={s.workspace}>
        <div className={s.controls}>
          {controls.map(({ key, label, min, max, step, show }) => {
            const value = values[key];
            const fill = (100 * (value - min)) / (max - min);
            return (
              <div key={key} className={s.control}>
                <div>
                  <label htmlFor={scope + key}>{label}</label>
                  <span>{show(value)}</span>
                </div>
                <input
                  id={scope + key}
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={value}
                  aria-valuetext={show(value)}
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, #e7b968 " +
                      fill +
                      "%, #3c4949 " +
                      fill +
                      "%)",
                  }}
                  onChange={(event) => {
                    const next = event.currentTarget.valueAsNumber;
                    setValues((current) => ({ ...current, [key]: next }));
                  }}
                />
              </div>
            );
          })}
        </div>
        <div className={s.readout}>
          <div className={s.metrics} aria-live="polite" aria-atomic="true">
            <div>
              <span>{result}</span>
              <strong className={difference > 0 ? s.above : s.below}>
                {dollars.format(Math.abs(difference))}
              </strong>
            </div>
            <div>
              <span>Break-even recovery</span>
              <strong>{threshold}</strong>
            </div>
          </div>
          <div className={s.graph} aria-hidden="true">
            {[0, 0.5, 1].map((fraction) => (
              <span
                key={fraction}
                className={s.yTick}
                style={{ bottom: fraction * 100 + "%" }}
              >
                ${maxY * fraction}
              </span>
            ))}
            {[0, 25, 50, 75, 100].map((progress) => (
              <span
                key={progress}
                className={s.xTick}
                style={{ left: progress + "%" }}
              >
                {progress}%
              </span>
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path
                d="M0 0H100V100H0ZM0 50H100M25 0V100M50 0V100M75 0V100"
                fill="none"
                stroke="#394443"
                vectorEffect="non-scaling-stroke"
              />
              <polygon
                points={
                  requiredRecovery === null
                    ? `0,100 100,${fullY} 100,${costY} 0,${costY}`
                    : `0,100 ${requiredRecovery},${costY} 0,${costY}`
                }
                fill="#e7b968"
                fillOpacity=".08"
              />
              {requiredRecovery !== null && (
                <polygon
                  points={`${requiredRecovery},${costY} 100,${fullY} 100,${costY}`}
                  fill="#69c5b8"
                  fillOpacity=".20"
                />
              )}
              <path
                d={`M0 100L100 ${fullY}`}
                stroke="#69c5b8"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={`M0 ${costY}H100`}
                stroke="#e7b968"
                strokeWidth="1.7"
                strokeDasharray="5 4"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={`M${recovery} 0V100`}
                stroke="#eaf4f28a"
                strokeDasharray="2 3"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {requiredRecovery !== null && (
              <span
                className={s.crossing}
                style={{
                  left: requiredRecovery + "%",
                  bottom: height(cost) + "%",
                }}
              />
            )}
            <span
              className={s.cursor}
              style={{
                left: recovery + "%",
                bottom: height(recoveredValue) + "%",
              }}
            />
          </div>
          <div className={s.axis}>Copper recovery</div>
          <div className={s.legend}>
            <span>
              Recovered value <b>{dollars.format(recoveredValue)}</b>
            </span>
            <span>
              Processing cost <b>{dollars.format(cost)}</b>
            </span>
          </div>
          {requiredRecovery === null && (
            <p className={s.warning}>
              Even full recovery would fall short by{" "}
              {dollars.format(cost - atFullRecovery)} per tonne.
            </p>
          )}
        </div>
      </div>
      <p className={s.note}>
        This example values all recovered copper at the selected price. The
        threshold covers processing alone. It excludes excavation, transport,
        smelter deductions, capital, reclamation and taxes. We calculate the
        difference before rounding each amount to cents, so the displayed
        figures can differ by one cent.
      </p>
    </section>
  );
}

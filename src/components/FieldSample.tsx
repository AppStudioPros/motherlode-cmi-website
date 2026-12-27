"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { EvidenceBadge } from "@/components/Evidence";
import { samples } from "../../public/atlas/field-depth-model.js";
import Icon from "./FieldIcons";
import s from "./FieldSample.module.css";

const report =
  "https://www.atsdr.cdc.gov/HAC/pha/UteUlayWasteRockSite/Ute-UlayMillsiteTailingsandWasteRock_HC%28final%29_07-27-2015_508.pdf#page=50";

const SelectedSample = createContext(samples[1].id);

export function DepthLink({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const id = useContext(SelectedSample);
  return (
    <a className={className} href={`/demo/depth?mode=depth&sample=${id}`}>
      {children}
    </a>
  );
}

export default function FieldSample({ children }: { children?: ReactNode }) {
  const [selected, setSelected] = useState(1);
  const active = samples[selected];
  return (
    <SelectedSample.Provider value={active.id}>
      <figure
        className={s.panel}
        aria-label="Ute–Ulay historical soil measurements"
      >
        <figcaption className={s.caption}>
          <div>
            <h3>Copper by depth</h3>
            <span>Ute–Ulay millsite · Colorado</span>
          </div>
          <span className={s.hole}>
            <Icon name="sample" size={16} /> UU-2
          </span>
        </figcaption>
        <div className={s.inner}>
          <div className={s.readout} aria-live="polite" aria-atomic="true">
            <span>
              <b>{active.copper}</b> mg/kg
            </span>
            <span>
              {active.id} · {active.from}–{active.to} ft
            </span>
            <EvidenceBadge kind="Verified" />
          </div>
          <div className={s.plot}>
            <div className={s.profile} aria-hidden="true">
              {[0, 2, 4, 6, 8].map((depth) => (
                <span
                  className={s.tick}
                  key={depth}
                  style={{ top: depth * 12.5 + "%" }}
                >
                  {depth}
                </span>
              ))}
              <div className={s.column}>
                <svg
                  viewBox="0 0 90 200"
                  preserveAspectRatio="none"
                  fill="none"
                  stroke="currentColor"
                >
                  {Array.from({ length: 60 }, (_, i) => (
                    <path
                      key={i}
                      d={`M-1 ${i * 4 - 15} Q24 ${Math.round(i * 3.7 - 17 + 10 * Math.sin(i / 5))} 47 ${i * 4 - 11} T92 ${Math.round(i * 4 - 18 + 15 * Math.cos(i / 4))}`}
                      strokeWidth={i % 5 === 0 ? 1.4 : 0.6}
                    />
                  ))}
                </svg>
                <div
                  className={s.interval}
                  style={{
                    top: active.from * 12.5 + "%",
                    height: (active.to - active.from) * 12.5 + "%",
                  }}
                />
              </div>
            </div>
            <div
              className={s.rows}
              role="group"
              aria-label="Select a sample depth"
            >
              {samples.map(({ id, from, to, copper }, index) => (
                <button
                  type="button"
                  key={id}
                  aria-label={`${id}, ${from} to ${to} feet, ${copper} milligrams of copper per kilogram`}
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
                >
                  <span className={s.label}>
                    <strong>{id}</strong>
                    <span>
                      {from}–{to} ft
                    </span>
                    <b>{copper}</b>
                  </span>
                  <span className={s.track} aria-hidden="true">
                    <span style={{ width: (copper / 800) * 100 + "%" }} />
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className={s.axes} aria-hidden="true">
            <span>Depth (ft)</span>
            <span>0</span>
            <span>800 mg/kg</span>
          </div>
        </div>
        <div className={s.foot}>
          <span>Historical soil samples</span>
          <a href={report} target="_blank" rel="noopener noreferrer">
            2015 report · Table A1 <Icon name="diagonal" size={14} />
          </a>
        </div>
      </figure>
      {children}
    </SelectedSample.Provider>
  );
}

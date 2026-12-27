"use client";
import { useEffect, useState } from "react";
import Icon from "../FieldIcons";
import { HomeCard } from "./Atlas";
import { config, sites } from "./product";
import s from "./HomeAtlas.module.css";

const featured = sites.find((site) => site.id === config.featured);
export default function HomeAtlas() {
  const [spinning, spin] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    function setPreference() {
      spin(!media.matches);
    }
    setPreference();
    media.addEventListener("change", setPreference);
    return () => media.removeEventListener("change", setPreference);
  }, []);
  if (!featured) return null;
  return (
    <figure
      id="terrain"
      className={s.orbit}
      aria-label="Lamartine rotating terrain"
    >
      <HomeCard
        config={config}
        sites={[featured]}
        href={"/demo?pin=" + featured.id + "&view=3d"}
        spinning={spinning}
      />
      <span aria-hidden="true" className={s.jump}>
        <Icon name="diagonal" size={22} />
      </span>
      <button
        type="button"
        className={s.rotate}
        onClick={() => spin(!spinning)}
        aria-label={spinning ? "Pause map rotation" : "Play map rotation"}
        title={spinning ? "Pause map rotation" : "Play map rotation"}
      >
        <Icon name={spinning ? "pause" : "play"} size={16} />
      </button>
      <figcaption>District reference · Vertical relief exaggerated</figcaption>
    </figure>
  );
}

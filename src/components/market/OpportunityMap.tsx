"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "../FieldIcons";
import s from "./OpportunityMap.module.css";

type Props = {
  selected: number;
  onSelect: (index: number) => void;
  options: readonly { name: string; kind: string }[];
  visible: readonly number[];
  compact?: boolean;
};

// Positions and outlines are drawn on a fictional 1000-unit map, never a
// survey, claim boundary or projection of the site's historical evidence.
const areas = [
  {
    x: 472,
    y: 523,
    outline: "310,485 416,378 497,434 574,409 652,535 547,639 467,618 399,674",
  },
  {
    x: 214,
    y: 255,
    outline: "118,247 226,138 313,199 279,315 196,351 155,306",
  },
  {
    x: 715,
    y: 238,
    outline: "607,173 755,122 804,247 772,305 650,360 634,259",
  },
  {
    x: 277,
    y: 794,
    outline: "162,786 239,694 379,746 364,830 286,905 203,891",
  },
];
const scales = [1, 1.32, 1.8, 2.4];

// Cache the synthetic relief once. Zoom and selection move the terrain and
// boundaries together without regenerating or fetching a background map.
let relief: ImageData | undefined;
function makeRelief(ctx: CanvasRenderingContext2D, size: number) {
  const values = new Float32Array(256 * 256);
  let seed = 347;
  for (let i = 0; i < values.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    values[i] = seed / 2147483648 - 1;
  }
  function noise(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    let u = x - i,
      v = y - j;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const a = values[(j & 255) * 256 + (i & 255)],
      b = values[(j & 255) * 256 + ((i + 1) & 255)];
    const c = values[((j + 1) & 255) * 256 + (i & 255)],
      d = values[((j + 1) & 255) * 256 + ((i + 1) & 255)];
    return (a + u * (b - a)) * (1 - v) + (c + u * (d - c)) * v;
  }

  const stride = size + 2;
  const z = new Float32Array(stride * stride);
  const surface = new Float32Array(z.length);
  for (let y = 0; y < stride; y++)
    for (let x = 0; x < stride; x++) {
      const u = x / size,
        v = y / size;
      let a = 2.7 * u + 0.34 * noise(u * 2.7, v * 3.1) + 12.3,
        b = 2.4 * v + 0.28 * noise(v * 4.4, u * 3.5) + 43.8;
      let value = 0,
        amplitude = 1;
      const i = x + y * stride;
      for (let k = 0; k < 8; k++) {
        const n = noise(a, b);
        value += amplitude * (0.48 - Math.abs(n));
        if (k === 3) surface[i] = value;
        const next = 1.63 * a + 1.23 * b + 17.01;
        b = 1.63 * b - 1.23 * a + 3.16;
        a = next;
        amplitude *= 0.442;
      }
      z[i] = value;
    }
  const image = ctx.createImageData(size, size);
  const pixels = image.data;
  for (let y = 1; y <= size; y++)
    for (let x = 1; x <= size; x++) {
      const i = x + y * stride,
        offset = ((y - 1) * size + x - 1) * 4;
      const dx = (z[i + 1] - z[i - 1]) * size * 0.092,
        dy = (z[i + stride] - z[i - stride]) * size * 0.092;
      const sun = Math.max(
        0,
        (dx * 0.6 + dy * 0.68 + 0.41) / Math.sqrt(1 + dx * dx + dy * dy),
      );
      const ridge = Math.max(0, Math.min(1, (z[i] + 0.3) * 0.95));
      const light = sun * (0.45 + ridge * 0.75);
      // Convert elevation differences to pixel distances for line antialiasing.
      const gx = surface[i + 1] - surface[i - 1],
        gy = surface[i + stride] - surface[i - stride];
      const contour = Math.round(surface[i] * 12);
      const distance =
        Math.abs(contour / 12 - surface[i]) /
        (0.5 * Math.sqrt(gx * gx + gy * gy) + 1e-6);
      const ink =
        Math.max(0, 1 - distance / (contour % 4 === 0 ? 1.95 : 1.26)) *
        (contour % 4 === 0 ? 0.69 : 0.41);
      const grain = values[i & 65535] * 4;
      pixels[offset] =
        (13 + ridge * 17 + light * 94 + grain) * (1 - ink) + ink * 247;
      pixels[offset + 1] =
        (28 + ridge * 21 + light * 98 + grain) * (1 - ink) + ink * 198;
      pixels[offset + 2] =
        (35 + ridge * 19 + light * 92 + grain) * (1 - ink) + ink * 126;
      pixels[offset + 3] = 255;
    }
  return image;
}

export default function OpportunityMap({
  selected,
  onSelect,
  options,
  visible,
  compact = false,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(0);
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext("2d");
    if (!ctx || !el) return;
    relief ??= makeRelief(ctx, el.width);
    ctx.putImageData(relief, 0, 0);
  }, []);
  const scale = scales[zoom];
  const focus = visible.includes(selected) ? areas[selected] : null;
  const left = focus
    ? Math.max(1 - scale, Math.min(0, 0.5 - (focus.x * scale) / 1000))
    : (1 - scale) * 0.5;
  const top = focus
    ? Math.max(1 - scale, Math.min(0, 0.5 - (focus.y * scale) / 1000))
    : (1 - scale) * 0.5;
  const pan = zoom
    ? { left: left * 100 + "%", top: top * 100 + "%" }
    : { left: "0%", top: "0%" };
  const shown = visible.filter((i) => areas[i] && options[i]);
  return (
    <div
      className={s.root}
      data-compact={compact}
      role="group"
      aria-label="Illustrative opportunity map"
    >
      <div
        className={s.world}
        style={{ width: scale * 100 + "%", height: scale * 100 + "%", ...pan }}
      >
        <canvas ref={canvas} width="768" height="768" aria-hidden="true" />
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {shown.map((i) => (
            <polygon
              key={i}
              points={areas[i].outline}
              vectorEffect="non-scaling-stroke"
              className={selected === i ? s.selected : s.available}
            />
          ))}
        </svg>
      </div>
      {shown.map((i) => {
        const active = selected === i;
        const x = (scale * areas[i].x) / 1000 + (zoom ? left : 0),
          y = (scale * areas[i].y) / 1000 + (zoom ? top : 0);
        if (
          !active &&
          (x < 0.064 ||
            x > 0.93 ||
            y < 0.075 ||
            y > 0.9 ||
            (x > 0.78 && (y < 0.25 || y > 0.62)))
        )
          return null;
        const name = options[i].name;
        return (
          <button
            key={i}
            type="button"
            className={s.pin}
            style={{ left: x * 100 + "%", top: y * 100 + "%" }}
            title={name + " · " + options[i].kind}
            aria-label={"Show " + name + " on map"}
            aria-pressed={active}
            onClick={() => onSelect(i)}
          >
            <span className={s.number}>{String(i + 1).padStart(2, "0")}</span>
            {active && (
              <>
                <span
                  className={s.name}
                  data-edge={x < 0.22 ? "left" : x > 0.69 ? "right" : "center"}
                >
                  {name}
                </span>
                <span className={s.target} />
              </>
            )}
          </button>
        );
      })}
      <button
        className={s.compass}
        type="button"
        aria-label="Reset map zoom"
        title="Reset map zoom"
        onClick={() => setZoom(0)}
      >
        <span>N</span>
        <Icon name="compass" size={17} />
      </button>
      <div className={s.tools}>
        <button
          type="button"
          aria-label="Zoom in on opportunity"
          disabled={zoom === scales.length - 1}
          onClick={() => setZoom(zoom + 1)}
        >
          <Icon name="plus" size={17} />
        </button>
        <button
          type="button"
          aria-label="Zoom out of opportunity"
          disabled={!zoom}
          onClick={() => setZoom(zoom - 1)}
        >
          <Icon name="minus" size={17} />
        </button>
      </div>
      <span className={s.note}>Fictional locations</span>
    </div>
  );
}

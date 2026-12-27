"use client";
import { useEffect, useRef } from "react";

// ACI's six-node signature. Closed paths keep the dots inside the launcher
// and eliminate the jumps caused by restarting an orbit on hover.
export default function ACINodes({ busy = false }: { busy?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const speed = useRef(1);
  speed.current = busy ? 3 : 1;
  useEffect(() => {
    const el = ref.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    ctx.setTransform(3, 0, 0, 3, 0, 0);
    let frame = 0,
      prev = 0,
      t = 0;
    const draw = (now: number) => {
      frame = 0;
      if (document.hidden) return;
      if (prev && !motion.matches && now - prev < 32) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const hover = el.closest("button")?.matches(":hover");
      if (!motion.matches && prev)
        t +=
          Math.min(now - prev, 85) *
          0.001 *
          Math.max(speed.current, hover ? 1.5 : 1);
      prev = now;
      ctx.clearRect(0, 0, 64, 64);
      const points = Array.from({ length: 6 }, (_, i) => {
        const a =
          (i * Math.PI) / 3 -
          0.34 +
          0.21 * t +
          0.28 * Math.sin(i * 2.7 + t * 0.96);
        const r = 16 + 5 * Math.sin(i * 1.6 + t * (0.63 + i * 0.056));
        return {
          x: 32 + Math.cos(a) * r,
          y: 32 + Math.sin(a) * r,
          pulse: 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.4),
        };
      });
      points.forEach((v, i) => {
        points.slice(i + 1).forEach((w, j) => {
          const dist = Math.hypot(v.x - w.x, v.y - w.y);
          ctx.beginPath();
          ctx.moveTo(v.x, v.y);
          ctx.lineTo(w.x, w.y);
          ctx.strokeStyle =
            "rgba(255,199,112," +
            Math.max(
              0.15,
              (1 - dist / 58) * (0.82 + 0.18 * Math.sin(t * 1.8 + i + j)),
            ) +
            ")";
          ctx.lineWidth = speed.current > 1 ? 1.45 : 1.13;
          ctx.stroke();
        });
      });
      points.forEach(({ x, y, pulse }, i) => {
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 10);
        halo.addColorStop(0, "rgba(255,183,68," + (0.5 + pulse * 0.44) + ")");
        halo.addColorStop(1, "rgba(255,162,28,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(x - 10, y - 10, 20, 20);
        ctx.beginPath();
        ctx.arc(x, y, 2.1 + pulse * 1.12, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 ? "#ffcd79" : "#fff2d6";
        ctx.fill();
      });
      if (!motion.matches) frame = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      prev = 0;
      draw(performance.now());
    };
    restart();
    document.addEventListener("visibilitychange", restart);
    motion.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", restart);
      motion.removeEventListener("change", restart);
    };
  }, []);
  return (
    <canvas
      aria-hidden="true"
      width="192"
      height="192"
      ref={ref}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}

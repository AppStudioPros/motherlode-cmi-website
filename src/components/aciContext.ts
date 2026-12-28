"use client";
import { useEffect, useState, type RefObject } from "react";
import type { Selection } from "@/lib/aci/pages";

type Context = {
  selection: Selection;
  host: HTMLDialogElement | null;
  name?: string;
};
function selected(path: string): Context {
  const host = document.querySelector<HTMLDialogElement>(
    "dialog[data-aci-host][open]",
  );
  if (host?.dataset.aciHost === "depth")
    return { host, selection: { path: "/demo/depth", mine_id: "HOMEPAGE" } };
  const source = document.querySelector<HTMLElement>(
    "[data-aci-lot],[data-aci-stage],[data-aci-mine]",
  )?.dataset;
  const selection: Selection = { path, mine_id: source?.aciMine || "HOMEPAGE" };
  if (source?.aciLot) selection.item = source.aciLot;
  if (source?.aciStage != null) {
    selection.stage = Number(source.aciStage);
    selection.area = source.aciArea;
    if (selection.area !== "Buyer" && source.aciPlan != null)
      selection.plan = Number(source.aciPlan);
  }
  if (source?.aciRelease) selection.shared = source.aciRelease === "shared";
  return { host, selection, name: source?.aciName };
}
export function useSelection(path: string) {
  const [ctx, set] = useState<Context>({
    selection: { path, mine_id: "HOMEPAGE" },
    host: null,
  });
  useEffect(() => {
    let fictional = false;
    function refresh() {
      const next = selected(path);
      if (fictional) next.selection.item = "fictional";
      set((old) =>
        old.host === next.host &&
        old.name === next.name &&
        JSON.stringify(old.selection) === JSON.stringify(next.selection)
          ? old
          : next,
      );
    }
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: [
        "open",
        "data-aci-mine",
        "data-aci-name",
        "data-aci-stage",
        "data-aci-area",
        "data-aci-lot",
        "data-aci-plan",
        "data-aci-release",
      ],
    });
    window.addEventListener("pageshow", refresh);
    // The address bar can keep #fictional after scrolling back to the real
    // records. Switch chat scopes at the middle of the visible page instead.
    const example =
      path === "/validation" && document.getElementById("fictional");
    let section: IntersectionObserver | undefined;
    function trackSection() {
      if (!example) return;
      section?.disconnect();
      const inset = Math.max(0, Math.floor(innerHeight / 2) - 1);
      section = new IntersectionObserver(
        ([entry]) => {
          fictional = entry.isIntersecting;
          refresh();
        },
        { rootMargin: `-${inset}px 0px` },
      );
      section.observe(example);
    }
    if (example) {
      trackSection();
      window.addEventListener("resize", trackSection);
    }
    return () => {
      observer.disconnect();
      window.removeEventListener("pageshow", refresh);
      section?.disconnect();
      window.removeEventListener("resize", trackSection);
    };
  }, [path]);
  return ctx;
}

// Keep the dock above the phone keyboard and out of the way of underlying actions.
export function useDock(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  host: HTMLDialogElement | null,
  scope: string,
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const vv = window.visualViewport;
    let frame = 0;
    function place() {
      frame = 0;
      if (!root) return;
      const h = vv?.height ?? innerHeight;
      const bottom = Math.max(0, innerHeight - h - (vv?.offsetTop ?? 0));
      root.style.setProperty("--screen", h + "px");
      root.style.setProperty("--keyboard", bottom + "px");
      root.toggleAttribute("data-compact", h < 500);
      if (open || !root.firstElementChild) return;
      const size = root.firstElementChild.getBoundingClientRect().width;
      const x =
        innerWidth - parseFloat(getComputedStyle(root).right) - size / 2;
      const y =
        innerHeight - parseFloat(getComputedStyle(root).bottom) - size / 2;
      const radius = size * 0.46;
      const controls =
        "a,button,input,textarea,select,summary,[role='button'],[role='slider'],[role='tab'],[data-aci-avoid]";
      const blocked = (cx: number, cy: number) => {
        for (const [dx, dy] of [
          [0, 0],
          [0, radius],
          [0, -radius],
          [radius, 0],
          [-radius, 0],
          [-radius * 0.77, radius * 0.77],
          [-radius * 0.77, -radius * 0.77],
        ]) {
          let e = document.elementFromPoint(cx + dx, cy + dy);
          if (e instanceof HTMLIFrameElement) {
            const box = e.getBoundingClientRect();
            // Only the site's public depth case is inspected, via hit testing.
            if (
              e.hasAttribute("data-depth-document") ||
              host?.dataset.aciHost === "depth"
            )
              try {
                e =
                  e.contentDocument?.elementFromPoint(
                    cx + dx - box.left,
                    cy + dy - box.top,
                  ) ?? null;
              } catch {
                e = null;
              }
          }
          if (e?.closest(controls)) return true;
          // Prefer the blank edge of the hero to its introductory copy.
          if (e?.matches("#demo p, #market-demo p") && innerWidth <= 480) {
            const range = document.createRange();
            range.selectNodeContents(e);
            if (
              Array.from(range.getClientRects()).some(
                (r) =>
                  r.right > cx + dx &&
                  r.left < cx + dx &&
                  r.top < cy + dy &&
                  r.bottom > cy + dy,
              )
            )
              return true;
          }
        }
        return false;
      };
      root.setAttribute("data-probing", "");
      let up = 0;
      while (up < h * 0.46 && blocked(x, y - up)) up += Math.ceil(size * 0.4);
      root.style.setProperty("--lift", (up >= h * 0.46 ? 0 : up) + "px");
      root.removeAttribute("data-probing");
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    place();
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    // Dynamically loaded terrain and dossier controls can appear without a resize.
    const changes = new MutationObserver(schedule);
    if (!open)
      changes.observe(host ?? document.body, {
        childList: true,
        subtree: true,
      });
    window.addEventListener("resize", schedule);
    vv?.addEventListener("resize", schedule);
    vv?.addEventListener("scroll", schedule);
    document.addEventListener("scroll", schedule, true);
    document.addEventListener("click", schedule, true);
    return () => {
      resize.disconnect();
      changes.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      vv?.removeEventListener("resize", schedule);
      vv?.removeEventListener("scroll", schedule);
      document.removeEventListener("scroll", schedule, true);
      document.removeEventListener("click", schedule, true);
    };
  }, [ref, open, host, scope]);
}

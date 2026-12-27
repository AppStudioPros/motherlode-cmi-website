"use client";

import { useEffect, useRef } from "react";
import { sampleIndex } from "../../../../public/atlas/field-depth-model.js";

export default function DepthDocument({
  title,
  mode,
  sample,
}: {
  title: string;
  mode: "surface" | "depth";
  sample?: string;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const selected = sampleIndex(sample) >= 0 ? `&sample=${sample}` : "";

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;

    function observeDocument() {
      observer?.disconnect();
      const body = frame?.contentDocument?.body;
      if (!frame || !body?.querySelector("main")) return;
      // The site's scrollbar follows the entire case, including expanded source notes.
      const resize = () => {
        frame.style.height =
          Math.ceil(body.getBoundingClientRect().height) + "px";
      };
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(body);
    }

    function syncSelection(event: MessageEvent) {
      if (
        event.origin !== location.origin ||
        event.source !== frame?.contentWindow
      )
        return;
      const state = event.data;
      if (
        state?.type !== "motherlode:field-selection" ||
        sampleIndex(state.sample) < 0 ||
        (state.mode !== "depth" && state.mode !== "surface")
      )
        return;
      const url = new URL(location.href);
      url.searchParams.set("mode", state.mode);
      url.searchParams.set("sample", state.sample);
      // Changing the active sample should never add a browser history entry.
      if (url.href !== location.href)
        history.replaceState(history.state, "", url);
    }

    window.addEventListener("message", syncSelection);
    frame.addEventListener("load", observeDocument);
    observeDocument();
    return () => {
      window.removeEventListener("message", syncSelection);
      frame.removeEventListener("load", observeDocument);
      observer?.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      data-depth-document
      title={title}
      src={`/atlas/field-depth.html?embed=page&mode=${mode}${selected}`}
      style={{ display: "block", width: "100%", height: "85vh", border: 0 }}
    />
  );
}

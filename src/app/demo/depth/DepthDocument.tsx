"use client";

import { useEffect, useRef } from "react";

export default function DepthDocument({ title, mode }: { title: string; mode: "surface" | "depth" }) {
  const frameRef = useRef<HTMLIFrameElement>(null);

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
        frame.style.height = Math.ceil(body.getBoundingClientRect().height) + "px";
      };
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(body);
    }

    frame.addEventListener("load", observeDocument);
    observeDocument();
    return () => {
      frame.removeEventListener("load", observeDocument);
      observer?.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      data-depth-document
      title={title}
      src={`/atlas/field-depth.html?embed=page&mode=${mode}`}
      style={{ display: "block", width: "100%", height: "85vh", border: 0 }}
    />
  );
}

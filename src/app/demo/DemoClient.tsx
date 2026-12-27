"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getMine, MINES } from "./_data/mines";
import { Atlas } from "@/components/atlas/Atlas";
import { config, sites } from "@/components/atlas/product";
import MineDossier from "./MineDossier";
import "./demo.css";

export function DemoClient() {
  const [result, setResult] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const report = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Previously shared mine reports used a hash. Restore them to the same selected 3D result.
    const url = new URL(location.href);
    const oldSite = new URLSearchParams(url.hash.slice(1)).get("site");
    if (oldSite && getMine(oldSite) && !url.searchParams.has("pin")) {
      url.hash = "";
      url.searchParams.set("pin", oldSite);
      url.searchParams.set("view", "3d");
      history.replaceState(history.state, "", url);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  }, []);

  const onResult = useCallback((id: string | null) => {
    setResult(id);
    setExpanded(false);
  }, []);
  const openDossier = useCallback((id: string) => {
    setResult(id);
    setExpanded(true);
    requestAnimationFrame(() =>
      report.current?.scrollIntoView({ block: "start" }),
    );
  }, []);
  const mine = result ? getMine(result) : null;

  return (
    <div className="cmi-demo-screen" data-aci-mine={mine?.id} data-aci-name={mine?.name}>
      <main className="container">
        <header className="cmi-intro">
          <p>Golden–Nederland corridor</p>
          <h1>Historical mine screening</h1>
          <div>
            What minerals could remain in historic workings and tailings?
          </div>
          <small>
            {MINES.length} representative mine records · Colorado Front Range
          </small>
        </header>
        <Atlas
          config={config}
          sites={sites}
          onResultChange={onResult}
          onScan={openDossier}
        />
        {mine && (
          <div ref={report} className="cmi-dossier-anchor">
            <MineDossier
              key={mine.id}
              mine={mine}
              expanded={expanded}
              onExpanded={setExpanded}
            />
          </div>
        )}
      </main>
    </div>
  );
}

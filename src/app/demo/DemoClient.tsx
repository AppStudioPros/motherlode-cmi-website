"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import installDemo from "./demo-logic";
import { MINES } from "./_data/mines";
import { Atlas } from "@/components/atlas/Atlas";
import { config, sites } from "@/components/atlas/product";
import "./demo.css";

export function DemoClient() {
  const handlers = useRef<{ open: (id:string)=>void }|null>(null);
  const [result,setResult]=useState<string|null>(null);
  const [collapsed,setCollapsed]=useState(false);
  useEffect(()=>{
    document.body.classList.add("demo-body-active");
    handlers.current = installDemo(MINES,setResult,()=>setResult(null),setCollapsed);
    return ()=>{handlers.current=null;document.body.classList.remove("demo-body-active")};
  },[]);
  const active=sites.find(s=>s.id===result);
  const host=active?document.getElementById("site-atlas-result"):null;
  return (
    <>
      <div className="topbar">
        <div className="brand">
          <span className="brand-name">MotherLode CMI</span>
          <span className="brand-sub">Live Demo · Colorado Front Range</span>
        </div>
        <span className="badge"><span className="badge-dot"></span>Patent Filed · Confidential</span>
      </div>

      <div className="container">
        {/* HERO */}
        <div className="hero">
          <h1>
            Per-site <span className="accent">critical-minerals intelligence</span><br />
            across the entire mining-active United States.
          </h1>
          <p className="hero-sub">
            MotherLode CMI integrates AI with comprehensive historical mining records, federal and state databases, and modern geological data to predict per-site critical-minerals content at fidelity not previously available, at speeds measured in hours, not months.
          </p>
          <div className="hero-why">
            <span className="why-pill"><strong>~95%</strong> of mining-active U.S. land outside modern survey coverage</span>
            <span className="why-pill"><strong>100K+</strong> documented historical sites with no critical-minerals characterization</span>
            <span className="why-pill"><strong>$50K–$200K</strong> replaced per site in engineering pre-screen costs</span>
            <span className="why-pill"><strong>Patent Filed</strong> — proprietary AI-scored reactivation methodology</span>
          </div>
        </div>

        {/* DEMO DISCLAIMER */}
        <div className="demo-disclaimer" role="note" aria-label="Demonstration disclaimer">
          <span className="demo-disclaimer-label">Demonstration Notice</span>
          <p>
            This is a low-level demonstration. The data shown is representative, not production-grade.
            Final platform capabilities exceed what&apos;s visible here.
          </p>
        </div>

        <div className="map-block">
          <button type="button" className="map-toggle-btn" aria-expanded={!collapsed} onClick={()=>setCollapsed(v=>!v)}>{collapsed?'Expand map':'Collapse map'}</button>
          <div hidden={collapsed}><Atlas config={config} sites={sites} onScan={id=>handlers.current?.open(id)} /></div>
        </div>

        {/* DATA OUTPUT (renders after selection) */}
        <div className="data-section" id="dataSection"></div>
        {active&&host&&createPortal(<Atlas key={active.id} config={config} sites={sites} initial={active}/>,host)}

        <div className="footer-note">
          © 2026 Lucid Tech LLC · MotherLode CMI · Patent Filed · For evaluation purposes only.
        </div>
      </div>
    </>
  );
}

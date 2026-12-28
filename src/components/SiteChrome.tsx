"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./FieldIcons";
import s from "./SiteChrome.module.css";

const menus = [
  {
    name: "Platform",
    links: [
      ["Overview", "/#platform"],
      ["Rotating terrain", "/#terrain"],
      ["Mine Atlas", "/demo"],
      ["Historical validation", "/validation"],
      ["Field measurements", "/demo/depth?mode=depth"],
      ["Sample report (PDF)", "/sample-report.pdf"],
    ],
  },
  { name: "Tailings & Recovery", href: "/recovery" },
  { name: "Marketplace", href: "/marketplace" },
  { name: "Enterprise", href: "/enterprise" },
  {
    name: "Programs",
    links: [
      ["Operator screening", "/operators"],
      ["Processor sourcing", "/sourcing"],
      ["Federal programs", "/compliance#federal"],
      ["Compliance", "/compliance"],
    ],
  },
  {
    name: "Company",
    links: [
      ["Our team", "/#team"],
      ["Contact", "/#contact"],
      ["Disclosures", "/disclosures"],
    ],
  },
] as const;
export function Brand() {
  return (
    <a href="/" className={s.brand} aria-label="MotherLode CMI home">
      <img width="50" height="43" src="/cmi.webp" alt="" />
      <span>
        MotherLode <b>CMI</b>
      </span>
    </a>
  );
}
export function SiteHeader() {
  const [active, setActive] = useState(""),
    [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setActive("");
    setMobile(false);
  }
  useEffect(() => {
    const out = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (active)
          header.current
            ?.querySelector<HTMLButtonElement>(
              '[data-submenu][aria-expanded="true"]',
            )
            ?.focus();
        else if (mobile) toggle.current?.focus();
        if (active) setActive("");
        else close();
      }
    };
    document.addEventListener("pointerdown", out);
    document.addEventListener("focusin", out);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("focusin", out);
      document.removeEventListener("keydown", escape);
    };
  }, [mobile, active]);
  return (
    <header data-site-header ref={header} className={s.header}>
      <div className={s.wrap}>
        <Brand />
        <nav
          className={s.nav}
          data-open={mobile}
          aria-label="Main"
          id="main-navigation"
        >
          {menus.map((item) =>
            "href" in item ? (
              <a href={item.href} key={item.name} onClick={close}>
                {item.name}
              </a>
            ) : (
              <div key={item.name} className={s.group}>
                <button
                  type="button"
                  aria-expanded={active === item.name}
                  data-submenu
                  onClick={() =>
                    setActive(active === item.name ? "" : item.name)
                  }
                >
                  {item.name}
                  <Icon name="down" size={13} />
                </button>
                {active === item.name && (
                  <div className={s.sub}>
                    {item.links.map(([name, url]) => (
                      <a href={url} key={name} onClick={close}>
                        {name}
                        <Icon name="diagonal" size={15} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}
        </nav>
        <a href="/demo" className={s.launch} onClick={close}>
          <span>Mine Atlas</span>
          <Icon name="diagonal" size={17} />
        </a>
        <button
          type="button"
          className={s.toggle}
          ref={toggle}
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-controls="main-navigation"
          aria-expanded={mobile}
          onClick={() => {
            setActive("");
            setMobile(!mobile);
          }}
        >
          <Icon name={mobile ? "close" : "menu"} size={22} />
        </button>
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer data-site-footer className={s.footer}>
      <div className={s.wrap}>
        <Brand />
        <nav aria-label="Footer">
          <a href="/operators">Operators</a>
          <a href="/enterprise">Enterprise</a>
          <a href="/sourcing">Sourcing</a>
          <a href="/compliance">Compliance</a>
          <a href="/investor">Investor overview</a>
          <a href="/#contact">Contact</a>
        </nav>
      </div>
      <div className={s.wrap}>
        <span>
          © {new Date().getFullYear()}{" "}
          <a href="https://lucidtechlabsllc.com">Lucid Tech LLC</a> ·{" "}
          <a href="https://motherlodereservoir.com">MotherLode Reservoir ↗</a>
        </span>
        <nav aria-label="Legal">
          <a href="/terms">Terms</a>
          <a href="/privacy">Privacy</a>
          <a href="/disclosures">Disclosures</a>
        </nav>
      </div>
    </footer>
  );
}

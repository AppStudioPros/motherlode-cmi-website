'use client';

import { useEffect, useRef, useState } from 'react';
import type { Site } from './model';
import css from './FieldDepth.module.css';

type Props = {
  site: 'cmi' | 'reservoir';
  selected?: Site;
  caseName: string;
  context: string;
  disabled?: boolean;
};

export default function FieldDepth({ site, caseName, context, disabled, selected }: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const scroll = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active) return;
    function receive(event: MessageEvent) {
      if (event.origin === window.location.origin &&
          event.source === frame.current?.contentWindow &&
          event.data?.type === 'motherlode:back-to-surface') {
        dialog.current?.close();
      }
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [active]);

  function open() {
    if (!dialog.current || dialog.current.open) return;
    scroll.current = { x: window.scrollX, y: window.scrollY };
    trigger.current?.dispatchEvent(new Event('atlas-field-depth-open', { bubbles: true }));
    dialog.current.showModal();
    setActive(true);
  }

  function restoreSurface() {
    setActive(false);
    trigger.current?.focus({ preventScroll: true });
    window.scrollTo({ left: scroll.current.x, top: scroll.current.y, behavior: 'instant' });
  }

  return (
    <div className={css.case}>
      <div>
        <small>{selected ? 'Selected mine' : 'Depth field case'}</small>
        <strong>{selected?.name || caseName}</strong>
        <span>{selected ? 'Depth references · Ute–Ulay and Lucky Friday' : context}</span>
      </div>
      <button ref={trigger} className={css.enter} data-field-depth-open type="button"
        aria-haspopup="dialog" disabled={disabled} onClick={open}>
        Explore Depth
      </button>
      <dialog ref={dialog} data-field-depth-dialog className={css.dialog}
        aria-label="Mine depth references" onClose={restoreSurface}>
        <div className={css.inner}>
          <div className={css.dialogBar}>
            <span>Mine depth references</span>
            <button type="button" aria-label="Close depth view" onClick={() => dialog.current?.close()}>×</button>
          </div>
          {active && selected && (
            <details className={css.selection}>
              <summary>Selected mine · {selected.name}</summary>
              <div className={css.selectionBody}>
                <dl>
                  {selected.facts.map(([name, value]) => (
                    <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
                <p>This representative mine record has no depth-resolved pressure, stress or temperature log. The field cases below identify their own locations.</p>
              </div>
            </details>
          )}
          {active && <iframe ref={frame} className={css.frame}
            title="Mine depth references and observations"
            src={'/atlas/field-depth.html?site=' + site + '&embed=1&mode=depth'} />}
        </div>
      </dialog>
    </div>
  );
}

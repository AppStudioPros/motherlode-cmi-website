'use client';

import { useEffect, useRef, useState } from 'react';
import css from './FieldDepth.module.css';

type Props = {
  site: 'cmi' | 'reservoir';
  caseName: string;
  context: string;
  disabled?: boolean;
};

export default function FieldDepth({ site, caseName, context, disabled }: Props) {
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
        <small>Depth field case</small>
        <strong>{caseName}</strong>
        <span>{context}</span>
      </div>
      <button ref={trigger} className={css.enter} data-field-depth-open type="button"
        aria-haspopup="dialog" disabled={disabled} onClick={open}>
        Explore Depth
      </button>
      <dialog ref={dialog} data-field-depth-dialog className={css.dialog}
        aria-label={caseName + ' depth field case'} onClose={restoreSurface}>
        <div className={css.inner}>
          <div className={css.dialogBar}>
            <span>{caseName} · Depth field case</span>
            <button type="button" aria-label="Close depth view" onClick={() => dialog.current?.close()}>×</button>
          </div>
          {active && <iframe ref={frame} className={css.frame}
            title={caseName + ' interactive depth records'}
            src={'/atlas/field-depth.html?site=' + site + '&embed=1&mode=depth'} />}
        </div>
      </dialog>
    </div>
  );
}

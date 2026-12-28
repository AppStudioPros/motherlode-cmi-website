'use client';

import { useId, useState } from 'react';
import { EvidenceBadge } from '@/components/Evidence';
import type { Site } from './model';
import type { EvidenceGroup, EvidenceItem } from './evidence';
import css from './evidence.module.css';

export type { EvidenceGroup, EvidenceItem } from './evidence';

type Props = {
  site: Site;
  groups: EvidenceGroup[];
  activeGroup?: string;
  activeItem?: string;
  onGroupChange?: (id: string) => void;
  onItemChange?: (id: string) => void;
};

function Reading({ item, site }: { item: EvidenceItem; site: Site }) {
  const source = site.report ? 'Synthetic pilot well' : site.score === null ? 'Historical review' : 'Representative mine record';
  return (
    <div className={css.reading}>
      <div className={css.readingLabel}><EvidenceBadge kind={item.kind}/> {item.label}</div>
      <strong className={css.readingValue}>{item.value}</strong>
      {item.detail && <p>{item.detail}</p>}
      <div className={css.source}>{item.source
        ? <a href={item.source.href} target="_blank" rel="noopener noreferrer">Read {item.source.label} ↗</a>
        : <>{source} · {site.name}</>}</div>
    </div>
  );
}

export function EvidencePanel({ site, groups, activeGroup, activeItem, onGroupChange, onItemChange }: Props) {
  const [pickedGroup, setPickedGroup] = useState('');
  const [pickedItem, setPickedItem] = useState('');
  const detailId = useId();
  const group = groups.find(g => g.id === (activeGroup ?? pickedGroup)) || groups[0];
  const item = group?.items.find(i => i.id === (activeItem ?? pickedItem)) || group?.items[0];
  if (!group || !item) return null;

  function chooseGroup(next: EvidenceGroup) {
    setPickedGroup(next.id);
    setPickedItem(next.items[0].id);
    onGroupChange?.(next.id);
    onItemChange?.(next.items[0].id);
  }

  return (
    <section className={css.panel} aria-label={'Record evidence for ' + site.name}>
      <div className={css.categories} role="group" aria-label="Evidence categories">
        {groups.map(g => (
          <button type="button" key={g.id} aria-pressed={g.id === group.id}
            onClick={() => chooseGroup(g)}>{g.label}</button>
        ))}
      </div>
      <div className={css.body}>
        <div className={css.fields} role="group" aria-label={group.label + ' fields'}>
          {group.items.map(i => (
            <button type="button" key={i.id} aria-controls={detailId} aria-pressed={i.id === item.id}
              onClick={() => { setPickedItem(i.id); onItemChange?.(i.id); }}>
              <EvidenceBadge kind={i.kind}/>
              <span className={css.fieldLabel}>{i.label}</span>
              <span className={css.fieldValue} data-citation={i.source ? true : undefined}>{i.value}</span>
              {i.score !== undefined && (
                <span className={css.bar} aria-hidden="true"><i style={{ width: i.score + '%' }}/></span>
              )}
            </button>
          ))}
        </div>
        <div id={detailId} className={css.detail} aria-live="polite">
          <Reading item={item} site={site}/>
        </div>
      </div>
    </section>
  );
}

export default EvidencePanel;

'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { useCivilization } from '@/lib/news/useCivilization';
import { earthManifest } from '@/lib/earth/static';
import { pickEarthAsset } from '@/lib/earth/select';
import { ITEM_CLASS_LABEL, ITEM_CLASSES } from '@/lib/classification';
import { EarthStage } from './EarthStage';
import css from './Earth.module.css';

const pct = (x: number) => `${Math.round(x * 100)}%`;

export function EarthPage() {
  const v = useCivilization();
  const era = v.progression.currentEra;
  const asset = useMemo(() => pickEarthAsset(earthManifest.assets, { eraId: era.id }), [era.id]);
  const pins = useMemo(() => v.feed.events.flatMap(e => (e.geo ? [e.geo] : [])), [v.feed]);
  const news = [...v.feed.events].reverse().slice(0, 40);
  // the Earth flies to the place of the newest news that has one
  const latest = [...v.feed.events].reverse().find(e => e.geo);
  const focus = useMemo(() => (latest?.geo ? { key: latest.id, lat: latest.geo.lat, lon: latest.geo.lon } : null), [latest?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className={css.page}>
      <header className={css.head}>
        <h1 className={css.title}>Earth</h1>
        <Link className={css.back} href="/sandbox">← Back to the sandbox</Link>
      </header>
      <div className={css.grid}>
        <div style={{ display: 'grid', gap: 20, alignContent: 'start' }}>
          <section className={css.card} aria-label="Earth">
            <EarthStage asset={asset} pins={pins} focus={focus} />
          </section>
          <section className={css.card} aria-label="World news">
            <h2 className={css.h2}>World news</h2>
            {news.length === 0
              ? <p className={css.muted}>{v.ready ? 'Nothing has happened since you last looked. Make something in the sandbox and come back.' : 'Loading…'}</p>
              : <ul className={css.news}>{news.map(e => <li key={e.id} data-class={e.itemClass ?? ''}>{e.headline}</li>)}</ul>}
          </section>
        </div>
        <div style={{ display: 'grid', gap: 20, alignContent: 'start' }}>
          <section className={css.card} aria-label="Civilization Index">
            <h2 className={css.h2}>Civilization Index</h2>
            <p className={css.score}>{v.index.score.toFixed(1)} <small>/ 100</small></p>
            <div style={{ marginTop: 12 }}>
              {(['progress', 'depth', 'era', 'balance'] as const).map(k => (
                <div className={css.row} key={k}><span>{k[0].toUpperCase() + k.slice(1)}</span><div className={css.bar}><i style={{ width: pct(v.index.parts[k]) }} /></div><span>{pct(v.index.parts[k])}</span></div>
              ))}
            </div>
            <div className={css.chips} style={{ marginTop: 10 }}>
              {ITEM_CLASSES.map(c => <span className={css.chip} key={c}>{ITEM_CLASS_LABEL[c]}: {v.index.byClass[c].unlocked}</span>)}
            </div>
            {v.index.frontier > 0 && <p className={css.muted} style={{ marginTop: 8 }}>Frontier items found: {v.index.frontier} (shown, not scored).</p>}
          </section>
          <section className={css.card} aria-label="Eras">
            <h2 className={css.h2}>Eras</h2>
            <ul className={css.eras}>
              {v.progression.eras.map(e => (
                <li key={e.id} data-open={e.open} data-current={e.id === era.id}>
                  <span>{e.name}</span><span>{e.open ? `${e.anchorsDone}/${e.anchorsTotal}` : 'closed'}</span>
                </li>
              ))}
            </ul>
            {v.nextSteps.length > 0 && <p className={css.muted} style={{ marginTop: 10 }}>You can make now: {v.nextSteps.join(', ')}.</p>}
          </section>
        </div>
      </div>
    </main>
  );
}

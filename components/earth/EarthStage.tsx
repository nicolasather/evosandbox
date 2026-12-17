import { markerPercent } from '@/lib/earth/select';
import type { EarthAsset } from '@/lib/earth/manifest';
import type { NewsGeo } from '@/lib/news/types';
import css from './Earth.module.css';

/** Shows ONE supplied picture or video, or says honestly that none was supplied. It never draws a stand-in Earth. */
export function EarthStage({ asset, pins }: { asset: EarthAsset | null; pins: readonly NewsGeo[] }) {
  if (!asset) {
    return (
      <div className={css.stage} role="img" aria-label="No Earth picture has been supplied yet">
        <p className={css.empty}><b>No Earth picture or video has been supplied yet.</b><br />Add files to <code>public/earth/</code> and list them in <code>data/earth/assets.manifest.json</code>. Nothing here is ever generated.</p>
      </div>
    );
  }
  return (
    <>
      <div className={css.stage}>
        {asset.kind === 'image'
          // eslint-disable-next-line @next/next/no-img-element -- owner-supplied files of unknown size; no remote optimiser involved
          ? <img src={asset.src} alt={asset.alt} />
          : <video src={asset.src} poster={asset.poster} controls muted loop playsInline preload="metadata" aria-label={asset.title} />}
        {asset.projection === 'equirectangular' && pins.map((p, i) => {
          const { x, y } = markerPercent(p.lat, p.lon);
          return <span key={i} className={css.pin} style={{ left: `${x}%`, top: `${y}%` }} title={p.region ?? ''} />;
        })}
      </div>
      <p className={css.caption}>{asset.title}{asset.credit ? ` · ${asset.credit}` : ''}{asset.license ? ` · ${asset.license}` : ''}</p>
    </>
  );
}

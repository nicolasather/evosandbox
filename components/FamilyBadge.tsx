'use client';

import { useMemo, useSyncExternalStore, type CSSProperties } from 'react';
import { Plate3D } from './Plate3D';
import { cssVar, THEME_EVENT } from '@/lib/theme';
import type { Discovery } from '@/lib/types';
import { markup, type GlyphNode } from '@/lib/glyphs';
import { familyInfo, familyOf, type ItemLike } from '@/lib/families/classify';
import { fallbackFor, validateArtMarkup } from '@/lib/families/art';

/* Merge-tab material system: which of the 40 families an item belongs to, its palette, and the safety-net picture.
   Each item keeps its own unique SVG; the family sheet appears only when that drawing is missing or invalid. */

export function useFamily(node: ItemLike & GlyphNode) {
  return useMemo(() => {
    const id = familyOf(node);
    const info = familyInfo(id);
    const invalid = validateArtMarkup(markup(node));
    return { id, info, fallback: invalid ? fallbackFor(node.id, id) : null, invalid };
  }, [node]);
}

export function FamilyBadge({ id, name, palette }: { id: string; name: string; palette: { name: string; hex: string }[] }) {
  return (
    <div className="fam-badge mono" data-family={id} aria-label={`Material family ${id}: ${name}`}>
      <span className="fam-no">F{id}</span>
      <span className="fam-name">{name}</span>
      <span className="fam-sw" aria-hidden="true">{palette.map(p => <i key={p.name} style={{ background: p.hex }} title={`${p.name} ${p.hex}`} />)}</span>
    </div>
  );
}

/** One quadrant of the family's 2x2 sheet, as a picture. */
export function FamilyFallbackArt({ sheet, qx, qy, label }: { sheet: string; qx: number; qy: number; label: string }) {
  return <div className="fam-fallback" role="img" aria-label={label} style={{ backgroundImage: `url(${sheet})`, backgroundPosition: `${qx * 100}% ${qy * 100}%` }} />;
}

/** Plain hex blend (the 3D plate reads these values as colours, so they must already be resolved). */
export function mixHex(a: string, b: string, t: number): string {
  const p = (h: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(h.trim()); const n = m ? parseInt(m[1], 16) : 0xe9e5dd; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const x = p(a); const y = p(b);
  return `#${x.map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, '0')).join('')}`;
}

/** the theme's text colour, as a hex: what the drawing's lines are mixed toward, so they stand out on a light panel too */
const onTheme = (changed: () => void) => { window.addEventListener(THEME_EVENT, changed); return () => window.removeEventListener(THEME_EVENT, changed); };
const inkNow = () => cssVar('--bone', '#E9E5DD');

/** The exhibit picture: the item's own drawing on a blueprint backdrop tinted with its family palette, plus the family label. */
export function ExhibitArt({ node, known }: { node: Discovery; known: boolean }) {
  const family = useFamily(node), ink = useSyncExternalStore(onTheme, inkNow, () => '#E9E5DD');
  const style = known && family.info ? ({ ['--fam-1' as string]: family.info.palette[0]?.hex, ['--fam-2' as string]: family.info.palette[1]?.hex ?? family.info.palette[0]?.hex } as CSSProperties) : undefined;
  // the drawing itself takes the family palette: strokes lean to the second colour, sparks and particles use the first
  const tint = known && family.info ? ({ ['--plate-line' as string]: mixHex(family.info.palette[1]?.hex ?? family.info.palette[0]?.hex ?? ink, ink, 0.38), ['--plate-spark' as string]: family.info.palette[0]?.hex } as CSSProperties) : undefined;
  return (
    <>
      <div className="exh-art" data-family={known ? family.id : undefined} style={{ ...style, ...tint }}>
        {known && family.fallback
          ? <FamilyFallbackArt sheet={family.fallback.sheet} qx={family.fallback.qx} qy={family.fallback.qy} label={`${node.n}: ${family.fallback.family.name} reference`} />
          : <Plate3D key={ink} node={node} locked={!known} label={known ? node.n : 'Undiscovered entry'} />}
      </div>
      {known && family.info && <FamilyBadge id={family.id} name={family.info.name} palette={family.info.palette} />}
    </>
  );
}

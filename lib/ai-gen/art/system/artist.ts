import { validateArtMarkup } from '@/lib/families/art';
import { boxOf, parseMarkup } from './geom';

/* THE ARTIST: draws a body the library does not have. It answers with line geometry only (schema evo.linegeom/1), never with SVG.
   Its answer is untrusted: compileGeometry is the only door, and a second, separate call must recognise the drawing without
   being told its name. The artist proposes geometry only; texture, scene and depth are added by our own code (compose.ts). */

export interface DrawRequest { name: string; description: string; ingredients: readonly string[]; /** why the previous attempt was refused */ feedback?: string }
export interface Artist {
  /** evo.linegeom/1 as parsed JSON (untrusted) */
  draw(req: DrawRequest): Promise<unknown>;
  /** Looks at the drawing and answers with ONE of `choices`. It must not be given the right answer. */
  recognise(markup: string, choices: readonly string[]): Promise<string>;
}

export const LINEGEOM_SCHEMA = {
  type: 'object',
  properties: {
    schema: { type: 'string', enum: ['evo.linegeom/1'] },
    strokes: {
      type: 'array', minItems: 3, maxItems: 40,
      items: { type: 'object', properties: { d: { type: 'string' }, z: { type: 'number' }, role: { type: 'string', enum: ['outline', 'part', 'detail'] } }, required: ['d', 'z', 'role'] },
    },
  },
  required: ['schema', 'strokes'],
} as const;

export function drawPrompt(r: DrawRequest): string {
  return [
    'You draw one object for a discovery game as clean line art. Reply with ONE JSON object, schema evo.linegeom/1, and nothing else.',
    `Object: "${r.name}"`,
    r.description ? `What it is: ${r.description}` : '',
    r.ingredients.length ? `Made from: ${r.ingredients.join(' + ')}` : '',
    'First decide what a person would look for to recognise this object: its silhouette, then the two or three parts that no other object has. Draw those.',
    'Canvas: x 6..94, y 6..94, y grows downward. The object fills the canvas, seen from the front or slightly from above.',
    '"strokes": 4 to 24 items. "d" is SVG path data (letters M L H V C Q A Z and numbers only). "role": outline = closed silhouette of a solid part (at least one), part = a visible component, detail = a small mark.',
    '"z": -8 (far) to 8 (near). Parts in front get a higher z.',
    'No text, letters, logos, brand or film characters, and no portrait of a real person. No frame, no ground line, no decoration in the corners.',
    r.feedback ? `Your previous drawing was refused: ${r.feedback}. Draw it again so that the silhouette is unmistakable.` : '',
  ].filter(Boolean).join('\n');
}

export type Compiled = { ok: true; markup: string } | { ok: false; reason: string };

/** Untrusted JSON -> markup in the game's grammar, or the reason for refusing it. */
export function compileGeometry(raw: unknown): Compiled {
  const no = (reason: string): Compiled => ({ ok: false, reason });
  const strokes = (raw as { strokes?: unknown } | null)?.strokes;
  if (!Array.isArray(strokes)) return no('no strokes');
  if (strokes.length < 3 || strokes.length > 40) return no(`${strokes.length} strokes (3 to 40 allowed)`);
  let out = '', closed = 0;
  for (const s of strokes as { d?: unknown; z?: unknown; role?: unknown }[]) {
    const d = typeof s?.d === 'string' ? s.d.trim() : '';
    if (!d || d.length > 1200 || !/^M[MLHVCSQTAZmlhvcsqtaz0-9eE .,\-]*$/.test(d) || !/\d/.test(d)) return no('path data has characters that are not allowed');
    const z = typeof s.z === 'number' && Number.isFinite(s.z) ? Math.max(-8, Math.min(8, Math.round(s.z))) : 0;
    if (s.role === 'outline' && /z\s*$/i.test(d)) closed++;
    out += `<g data-z="${z}"><path d="${d}"${s.role === 'detail' ? ' opacity="0.6"' : ''}/></g>`;
  }
  if (!closed) return no('no closed outline');
  const bad = validateArtMarkup(out);
  if (bad) return no(bad);
  const shapes = parseMarkup(out), b = boxOf(shapes);
  if (!shapes.length || !b.every(Number.isFinite)) return no('unreadable geometry');
  if (b[0] < -10 || b[1] < -10 || b[2] > 110 || b[3] > 110) return no('drawing leaves the canvas');
  if (Math.max(b[2] - b[0], b[3] - b[1]) < 40) return no('drawing is too small');
  return { ok: true, markup: out };
}

/** Draw, compile, then ask for the name blind among 6. `null` after `tries` refusals. */
export async function commission(artist: Artist, req: DrawRequest, decoys: readonly string[], preview: (body: string) => string, tries = 3): Promise<string | null> {
  let feedback: string | undefined;
  for (let i = 0; i < tries; i++) {
    const c = compileGeometry(await artist.draw({ ...req, feedback }));
    if (!c.ok) { feedback = c.reason; continue; }
    const others = decoys.filter(d => d.toLowerCase() !== req.name.toLowerCase()).slice(0, 5), at = (req.name.length + i) % (others.length + 1);
    const choices = [...others.slice(0, at), req.name, ...others.slice(at)];
    const seen = (await artist.recognise(preview(c.markup), choices)).trim();
    if (seen.toLowerCase() === req.name.toLowerCase()) return c.markup;
    feedback = choices.includes(seen) ? `it looked like "${seen}"` : 'nobody could tell what it was';
  }
  return null;
}

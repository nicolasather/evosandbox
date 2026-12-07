/** @jest-environment jsdom */
import { CLIP_IDS } from '../../clips';
import { registerBench } from '../../../craft/bus';
import { buildCatalogue, catalogue, forTarget, hazardStatus, pick, HAZARDS, CLASSES } from '../catalogue';
import { applyEffect } from '../effects';
import { pressable, scanTargets } from '../scan';
import { clearHazardProps, spawnHazardProp } from '../props';

describe('crew world catalogue', () => {
  const all = catalogue();
  it('has at least 1000 unique interactions and every one is distinct', () => {
    expect(all.length).toBeGreaterThanOrEqual(1000);
    expect(new Set(all.map(i => i.id)).size).toBe(all.length);
  });
  it('only uses clips that exist; lines stay within 6 words', () => {
    const known = new Set(CLIP_IDS);
    for (const i of all) { for (const c of i.clips) expect(known.has(c)).toBe(true); for (const t of [i.say, i.sorry]) if (t) expect(t.trim().split(/\s+/).length).toBeLessThanOrEqual(6); }
  });
  it('every item class, hazard, button kind and character has something to do', () => {
    for (const k of CLASSES) for (const w of ['kip', 'vex', 'orra'] as const) expect(forTarget(`item:${k}`, w).length).toBeGreaterThan(0);
    for (const h of HAZARDS) for (const w of ['kip', 'vex', 'orra'] as const) expect(forTarget(`hazard:${h}`, w).length).toBeGreaterThan(0);
    for (const k of ['button:answer', 'button:ui'] as const) expect(forTarget(k, 'kip').length).toBeGreaterThan(0);
  });
  it('soft things are knocked about and hard things are patted — and not always the same', () => {
    const fibre = new Set(forTarget('item:fibre', 'kip').map(i => i.effect));
    const stone = forTarget('item:mineral', 'kip');
    expect(fibre.has('knock') || fibre.has('toss')).toBe(true);
    expect(stone.some(i => i.verb === 'pat')).toBe(true);
    expect(new Set(stone.map(i => i.verb)).size).toBeGreaterThan(3);
  });
  it('fire gives a burning, fleeing creature; some annoying verbs apologise, not all', () => {
    expect(hazardStatus('fire', 'catch-fire')).toEqual({ status: 'burning', flee: true });
    const annoy = all.filter(i => i.mood === 'annoy');
    expect(annoy.some(i => i.sorry)).toBe(true); expect(annoy.some(i => !i.sorry)).toBe(true);
  });
  it('nobody sits on, hugs or body-checks something sharp or burning', () => {
    for (const k of ['item:edge', 'item:tool', 'item:flame', 'item:energy'] as const) for (const v of ['sit', 'hug', 'bonk', 'shoulder']) expect(all.some(i => i.target === k && i.verb === v)).toBe(false);
  });
  it('is deterministic and pick avoids what was just done', () => {
    expect(buildCatalogue().map(i => i.id)).toEqual(all.map(i => i.id));
    const l = forTarget('item:wood', 'vex'); const first = pick(l, new Set(), () => 0)!;
    expect(pick(l, new Set([first.verb + '|' + first.clips.join('>')]), () => 0)!.id).not.toBe(first.id);
  });
});

const rect = (l: number, t: number, w = 40, h = 40) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h, x: l, y: t, toJSON() {} } as DOMRect);
const mk = (html: string) => { document.body.innerHTML = html; document.querySelectorAll<HTMLElement>('*').forEach(e => { e.getBoundingClientRect = () => rect(100, 100); }); };

describe('crew world scan and effects', () => {
  it('finds bench pieces by material, treats fire/liquid as hazards, ignores held pieces', () => {
    mk('<div class="wb-body" data-item="stone" data-mat="stone"></div><div class="wb-body" data-item="fibre" data-mat="fibre"></div><div class="wb-body wb-held" data-item="x" data-mat="stone"></div><div class="wb-body" data-item="torch" data-mat="fire"></div><div data-crew-hazard="ice"></div>');
    const kinds = scanTargets().map(t => t.kind).sort();
    expect(kinds).toEqual(['hazard:fire', 'hazard:ice', 'item:flame', 'item:fibre', 'item:mineral'].sort());
  });
  it('only marked, harmless buttons can ever be pressed', () => {
    mk('<button data-crew-press="answer">Fire</button><button data-crew-press="ui" aria-label="Reset the game">x</button><button>Plain</button><button data-crew-press="ui" disabled>no</button><div aria-modal="true"><button data-crew-press="answer">Modal</button></div><form><button data-crew-press="ui">Form</button></form>');
    const found = scanTargets().filter(t => t.kind.startsWith('button:'));
    expect(found).toHaveLength(1);
    expect(found[0].el.textContent).toBe('Fire');
    expect(pressable(document.querySelector('button:not([data-crew-press])')!)).toBeNull();
  });
  it('a shove goes through the bench handle; a press clicks the real button once', () => {
    mk('<div class="wb-body" data-item="fibre" data-mat="fibre"></div><button data-crew-press="answer">Yes</button>');
    const calls: unknown[][] = [];
    const un = registerBench({ spawn: () => true, contains: () => true, element: () => null, nudge: (...a) => { calls.push(a); return true; } });
    const t = scanTargets();
    expect(applyEffect(t.find(x => x.kind === 'item:fibre')!, 'knock', 1).applied).toBe(true);
    expect(calls[0][0]).toBe('fibre'); expect(Number(calls[0][1])).toBeGreaterThan(0);
    let clicks = 0; const b = t.find(x => x.kind === 'button:answer')!; b.el.addEventListener('click', () => { clicks++; });
    expect(applyEffect(b, 'press', 1).applied).toBe(true); expect(clicks).toBe(1);
    un();
    expect(applyEffect(t.find(x => x.kind === 'item:fibre')!, 'knock', 1).applied).toBe(false);
  });
  it('a hazard prop is found by the scan, only one lives at a time, and it can be cleared', () => {
    mk('<div class="crew-lane"></div>');
    const lane = document.querySelector<HTMLElement>('.crew-lane')!;
    const el = spawnHazardProp(lane, 300, 500, 'fire');
    expect(el).not.toBeNull();
    expect(spawnHazardProp(lane, 100, 100, 'ice')).toBeNull();
    el!.getBoundingClientRect = () => rect(280, 460);
    expect(scanTargets().map(t => t.kind)).toContain('hazard:fire');
    clearHazardProps(lane);
    expect(lane.querySelector('.crew-prop')).toBeNull();
  });
});

'use client';

import { featureOf, type FeatureId } from '@/lib/unlocks/registry';
import { CREW } from '@/lib/characters/registry';
import { SandboxIcon, type SandboxIconId } from './SandboxIcons';

/* What opens when, in the order it opens. The numbers are read from the rules themselves (lib/unlocks/registry, lib/characters/registry),
   so this page can never say something else than what the game does. */

const TABS: readonly { icon: SandboxIconId; name: string; line: string; feature?: FeatureId }[] = [
  { icon: 'workspace', name: 'Workspace', line: 'where you experiment.' },
  { icon: 'earth', name: 'Earth', line: 'your own planet. It grows with everything you make.', feature: 'earth' },
  { icon: 'archive', name: 'Archive', line: 'every discovery you have made, searchable.', feature: 'archive' },
  { icon: 'graph', name: 'Graph', line: 'how your discoveries connect.', feature: 'graph' },
  { icon: 'timeline', name: 'Timeline', line: 'a road through history, with your discoveries beside it.', feature: 'timeline' },
];
const MORE: readonly FeatureId[] = ['journal', 'companion', 'collection', 'goals', 'explore'];
/** what the list calls it, where the name of the button alone would not say where it is */
const MORE_NAME: Partial<Record<FeatureId, string>> = { explore: 'Explore, in Earth' };

const RACE = 'a race against somebody else for one item.';
const RACE_RULES = 'You both choose how long it may take; a longer race is worth more points. The number at the top is how few things you still have to make; it goes down by one with every right craft. You can hold 20 things: one more, and the one of least use goes. Once a minute each of you can ask for a hint, and both get one: the next craft for you, and theirs for them. Click two things and they come together; click a hint and it is made for you. When the time is up, whoever has fewer steps left wins. Three or more can race too: strangers start 15 seconds after the third one is there, a room starts when the one who opened it says so. The first is a win, the last a loss, everybody between a draw, and the others race on after somebody made it.';

const finds = (n: number) => `${n} ${n === 1 ? 'discovery' : 'discoveries'}`;

function Need({ need, made, open }: { need: number; made: number; open: boolean }) {
  if (open) return <span className="sx-need" data-open="">Open{need > 0 && `, since ${finds(need)}`}</span>;
  return (
    <span className="sx-need">
      <span>Opens at {finds(need)}. You have {made}, so {need - made} to go.</span>
      <i aria-hidden="true"><u style={{ width: `${Math.round((Math.min(made, need) / need) * 100)}%` }} /></i>
    </span>
  );
}

export function PlacesHelp({ made, has, online, eraName }: {
  /** discoveries made so far */ made: number;
  has: (f: FeatureId) => boolean;
  online: boolean;
  eraName: (id: string) => string;
}) {
  const row = (icon: SandboxIconId, name: string, line: string, need: number, open: boolean) => (
    <li key={name} data-locked={!open || undefined}>
      <SandboxIcon id={open ? icon : 'locked'} size={20} />
      <div><p><b>{name}</b>: {line}</p><Need need={need} made={made} open={open} /></div>
    </li>
  );
  return (
    <>
      <h3 className="mono">Tabs, and when they open</h3>
      <p>Only the Workspace is there at first. Every new thing you make counts as one discovery, and the tabs open one after the other.</p>
      <ul className="sx-help-places" data-testid="help-places">
        {TABS.map(t => row(t.icon, t.name, t.line, t.feature ? featureOf(t.feature).rule.made ?? 0 : 0, !t.feature || has(t.feature)))}
        {/* the rules of a race are long: they come with the tab */}
        {row('online', 'Online', online ? `${RACE} ${RACE_RULES}` : RACE, has('online') || !online ? featureOf('online').rule.made ?? 0 : 0, online)}
      </ul>
      <h3 className="mono">What else opens on the way</h3>
      <ul className="sx-help-more">
        {MORE.map(featureOf).map(f => <li key={f.id} data-locked={!has(f.id) || undefined}><b>{MORE_NAME[f.id] ?? f.label}</b><span>{has(f.id) ? 'open' : `at ${finds(f.rule.made ?? 0)}`}</span></li>)}
        {CREW.map(c => <li key={c.id} data-locked={(c.unlock.made !== undefined && made < c.unlock.made) || undefined}><b>{c.name}</b><span>{c.unlock.made !== undefined ? (made >= c.unlock.made ? 'is here' : `comes at ${finds(c.unlock.made)}`) : `comes when you reach ${eraName(c.unlock.era ?? '')}`}</span></li>)}
      </ul>
    </>
  );
}

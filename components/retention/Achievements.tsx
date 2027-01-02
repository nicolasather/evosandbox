'use client';
import { useState } from 'react';
import type { Engine } from '@/lib/engine';
import { ACHIEVEMENTS as ALL, DAILY_BY_ID, type AchievementDef } from '@/lib/retention/catalog';
import { dailyLine, dailyName, todayKey } from '@/lib/retention/daily';
import { achievementProgress, runtime, snapshot } from '@/lib/retention/runtime';
import { offersAchievement } from '@/lib/retention/offered';
import { retention } from '@/lib/retention/store';
import { RArt } from './RArt';
import { useRetention } from './hooks';

const ACHIEVEMENTS = ALL.filter(offersAchievement);
const KINDS: [string, string, (a: AchievementDef) => boolean][] = [
  ['all', 'All', () => true], ['finds', 'Finds', a => a.trigger === 'unique_discovery' || a.trigger === 'era_reached' || a.trigger === 'unique_route_count'],
  ['story', 'Story', a => a.trigger === 'story'], ['games', 'Games', a => a.trigger === 'streak' || a.trigger === 'round'],
  ['days', 'Days', a => a.trigger === 'daily_unique_dates_completed' || a.trigger === 'tales'], ['secrets', 'Secrets', a => a.trigger === 'easter_unique_count'],
];
const when = (at: number) => (at > 0 ? new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'earned');

/** One picture for each achievement: a shadow until it is earned, then it may stand for the player (Online). */
export function Achievements({ engine }: { engine: Engine }) {
  const r = useRetention(), sn = snapshot(engine, runtime.currentRoutes), day = r.daily[todayKey()];
  const [kind, setKind] = useState('all');
  const list = ACHIEVEMENTS.filter(KINDS.find(k => k[0] === kind)![2]);
  const [sel, setSel] = useState<string | null>(null);
  const a = list.find(x => x.id === sel) ?? list.find(x => x.id === r.avatar) ?? list.find(x => r.achievements[x.id] !== undefined) ?? list[0];
  const p = achievementProgress(a, sn), at = r.achievements[a.id], worn = r.avatar === a.id, secret = a.trigger === 'story' && at === undefined;
  return (
    <div className="rshop">
      <div className="rsub" role="tablist" aria-label="Kinds of achievements">
        {KINDS.filter(k => ACHIEVEMENTS.some(k[2])).map(([id, label]) => <button key={id} role="tab" className="chip" aria-selected={kind === id} onClick={() => setKind(id)}>{label}</button>)}
      </div>
      <div className="rshop-body">
        <ul className="rgrid ravatars" aria-label="Achievements">
          {list.map(x => {
            const have = r.achievements[x.id] !== undefined, name = x.trigger === 'story' && !have ? 'Not yet' : x.name;
            return (
              <li key={x.id}>
                <button className="rcard" aria-pressed={x.id === a.id} aria-label={`${name}${have ? '' : ', not earned yet'}`} data-owned={have ? '1' : '0'} data-eq={r.avatar === x.id ? '1' : '0'} onClick={() => setSel(x.id)}>
                  <span className="rcard-art"><RArt kind="avatars" id={x.id} size={64} title={name} className={have ? undefined : 'rshade'} accent={have} /></span>
                  <span className="rcard-name">{name}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <aside className="rdetail" aria-live="polite">
          <div className="rdetail-art"><RArt kind="avatars" id={a.id} size={150} title={secret ? 'Not yet' : a.name} className={at === undefined ? 'rshade' : undefined} accent={at !== undefined} /></div>
          <h3>{secret ? 'Not yet' : a.name}</h3>
          <p className="rdetail-say">{a.description}</p>
          {at !== undefined ? <p className="rdim">{when(at)}</p> : !secret && p.need > 1 && <><progress max={p.need} value={Math.min(p.have, p.need)} aria-label="How far you are" /><p className="rdim num">{Math.min(p.have, p.need).toLocaleString('en-US')} of {p.need.toLocaleString('en-US')}</p></>}
          {at !== undefined && <div className="rbtns"><button className={worn ? 'chip' : 'chip rbuy'} onClick={() => retention.wear(worn ? null : a.id)}>{worn ? 'Stop using this picture' : 'Use this picture'}</button></div>}
          {day && kind === 'all' && (
            <div className="rtoday">
              <h3>Today</h3>
              <ul>{day.picks.map(id => { const d = DAILY_BY_ID[id]; if (!d) return null; const done = day.done.includes(id); return <li key={id} data-done={done ? '1' : '0'}><b>{dailyName(d)}</b><span>{dailyLine(d)}</span><i className="num">{done ? 'Done' : `${day.progress[id] ?? 0} of ${d.target}`}</i></li>; })}</ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

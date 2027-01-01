import { nextDoor } from '@/lib/unlocks/next';

/* How far it is to the next thing that opens (owner, 01/01/2027: on the craft screen, clear enough to be noticed, small enough
   not to be in the way). It takes no clicks. */
export function NextDoor({ made }: { made: number }) {
  const next = nextDoor(made);
  if (!next) return null;
  return (
    <div className="next-door" role="status">
      <p><b className="num">{next.left}</b> more {next.left === 1 ? 'find' : 'finds'} until <b>{next.feature.label}</b> opens</p>
      <i aria-hidden="true"><u style={{ width: `${Math.round(next.part * 100)}%` }} /></i>
    </div>
  );
}

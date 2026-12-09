/** A worked material the player is holding (Fibre Strands, Tied Bundle…) is a discovery they have made: its exhibit must say so. */
import { render } from '@testing-library/react';
import rawDb from '@/data/db.json';
import processing from '@/data/processing.json';
import { Engine } from '@/lib/engine';
import { applyProcessing } from '@/lib/processing/overlay';
import { ExhibitPanel } from '@/components/ExhibitPanel';
import type { ProcessingData } from '@/lib/processing/types';
import type { Db } from '@/lib/types';

const db = applyProcessing(rawDb as unknown as Db, processing as unknown as ProcessingData);
const nothing = () => {};

it('shows every held worked material as known, with no blank or "Infinity" fields', () => {
  const engine = new Engine(db);
  const states = db.states!;
  expect(states.length).toBeGreaterThan(5);
  for (const state of states) {
    engine.states.add(state.id);
    const { container, unmount } = render(<ExhibitPanel engine={engine} node={engine.get(state.id)!} open onOpen={nothing} onClose={nothing} onHint={() => null} />);
    expect(container.querySelector('.exh-name')!.textContent).toBe(state.n);
    expect(container.querySelector('.exh-head')!.textContent).not.toMatch(/Not found yet|NO\. 000/);
    expect(container.textContent).not.toMatch(/Infinity|Not yet discovered/);
    expect(container.textContent).not.toMatch(/DEPTH\s*steps|at least 0 distinct/);
    unmount();
  }
});

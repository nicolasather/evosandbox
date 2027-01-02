import { render } from '@testing-library/react';
import { Sandbox } from '@/components/Sandbox';
import { createEngine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { retention } from '@/lib/retention/store';

/* A new player on the workspace has no Archive or Timeline mounted: they are created only when the player opens them. */
describe('optional views are not mounted before they are opened', () => {
  it('a fresh workspace mounts neither the Archive nor the Timeline', () => {
    const { container } = render(<Sandbox />);
    expect(container.querySelector('#v-work')).toBeInTheDocument();
    expect(container.querySelector('#v-arch')).toBeNull();
    expect(container.querySelector('#v-time')).toBeNull();
  });
});

/* Starting a new journey (a new engine) must not touch what the player has earned. */
describe('achievements survive a new journey', () => {
  it('pictures and looks are unchanged when a new engine is created', () => {
    retention.unlockAchievement('discovery-01', 1); retention.wear('discovery-01'); retention.equip('icon', 'icon-flint');
    const before = JSON.stringify(retention.get());
    createEngine(playDb);
    expect(JSON.stringify(retention.get())).toBe(before);
  });
});

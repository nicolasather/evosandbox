import { fireEvent, render, screen, within } from '@testing-library/react';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { takeRequest } from '@/lib/earth/goto';
import { storiesOf } from '@/lib/news/chronicle';
import { ItemStories } from '../ItemStories';
import { NewsRoom } from '../NewsRoom';

const held = new Set(playDb.nodes.map(n => n.id)), info = { k: 0.6, held, nameOf: (id: string) => id };
describe('NewsRoom', () => {
  it('shows one story at a time, and the next on asking', () => {
    render(<NewsRoom info={() => ({ ...info, year: 1850 })} onClose={() => {}} />);
    expect(screen.getAllByTestId('news-story')).toHaveLength(1); const was = screen.getByRole('heading').textContent; expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Next' })); expect(screen.getAllByTestId('news-story')).toHaveLength(1); expect(screen.getByRole('heading').textContent).not.toBe(was);
    fireEvent.keyDown(window, { key: 'ArrowLeft' }); expect(screen.getByRole('heading').textContent).toBe(was);
  });
  it('begins with the headline one clicked on', () => { render(<NewsRoom first={{ id: 'discovery:x', kind: 'discovery', seq: 1, headline: 'Somebody made a wheel.', source: 'template' }} info={() => ({ ...info, year: 1850 })} onClose={() => {}} />); expect(screen.getByRole('heading')).toHaveTextContent('Somebody made a wheel.'); });
  it('puts no label on the future, points to the page about fact and play, and goes to a place', () => {
    const onEarth = jest.fn(); render(<NewsRoom info={() => ({ ...info, year: 2400, onEarth })} onClose={() => {}} />);
    expect(screen.getByTestId('news-story').textContent).not.toMatch(/Forecast|A guess|A prediction|A joke/); expect(document.querySelector('a[href="/notice"]')).toBeTruthy(); fireEvent.click(screen.getByRole('button', { name: 'See the place' })); expect(onEarth).toHaveBeenCalled(); expect(takeRequest()?.kind).toBe('entry'); expect(takeRequest()).toBeNull();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'states' } }); expect(screen.getByRole('dialog').textContent).toMatch(/Nobody can say/);
  });
  it('one topic, one ruler', () => {
    render(<NewsRoom info={() => ({ ...info, year: 117 })} onClose={() => {}} />); fireEvent.change(screen.getByRole('combobox'), { target: { value: 'animal' } });
    for (let i = 0; i < 4; i++) { expect(screen.getByTestId('news-story').dataset.topic).toBe('animal'); fireEvent.click(screen.getByRole('button', { name: 'Next' })); }
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'states' } }); expect(screen.getByText(/^Since /)).toBeInTheDocument();
  });
});
it('an item says nothing about what lies after the year of the player', () => {
  const e = new Engine(playDb); const { container } = render(<ItemStories engine={e} id="factory" onEarth={() => {}} />); expect(storiesOf('factory').length).toBeGreaterThan(0); expect(within(container).queryAllByText(/^\d{4},/)).toHaveLength(0);
});

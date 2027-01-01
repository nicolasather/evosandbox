import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { attachGlide } from '@/lib/glide';

/* jsdom lays nothing out: each choice is given a width and a place from its order in the row */
beforeAll(() => {
  const at = (el: HTMLElement) => Array.from(el.parentElement?.children ?? []).indexOf(el);
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { return 100; } });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { return 40; } });
  Object.defineProperty(HTMLElement.prototype, 'offsetLeft', { configurable: true, get() { return at(this as HTMLElement) * 100; } });
  Object.defineProperty(HTMLElement.prototype, 'offsetTop', { configurable: true, get() { return 0; } });
});

function Row() {
  const [on, setOn] = useState(0);
  return <div data-testid="row" ref={attachGlide}>{['two', 'three'].map((t, i) => <button key={t} aria-pressed={on === i} onClick={() => setOn(i)}>{t}</button>)}</div>;
}
const where = () => { const r = screen.getByTestId('row'); return [r.dataset.glide, r.style.getPropertyValue('--gx')]; };

describe('the mark that follows the pointer', () => {
  it('rests on the chosen one, follows the pointer and comes back', () => {
    render(<Row />);
    expect(where()).toEqual(['rest', '0px']);
    fireEvent.pointerOver(screen.getByText('three'));
    expect(where()).toEqual(['on', '100px']);
    fireEvent.pointerLeave(screen.getByTestId('row'));
    expect(where()).toEqual(['rest', '0px']);
  });

  it('moves its resting place when another one is chosen', async () => {
    render(<Row />);
    await act(async () => { fireEvent.click(screen.getByText('three')); });
    expect(where()).toEqual(['rest', '100px']);
  });
});

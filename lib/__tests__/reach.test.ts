import { forgetChapter } from '../chapters';
import { countReach } from '../reach';

describe('counting how far people get', () => {
  beforeEach(() => { window.localStorage.clear(); forgetChapter(); });
  it('sends one address for each mark, once, and nothing else', () => {
    const send = jest.fn(); countReach(0, send); countReach(1, send); countReach(5, send); countReach(12, send); countReach(12, send);
    expect(send.mock.calls.map(c => c[0].path)).toEqual(['/reached/1', '/reached/10']);
  });
  it('leaves out a browser that asks not to be tracked', () => { const send = jest.fn(); Object.defineProperty(navigator, 'doNotTrack', { value: '1', configurable: true }); countReach(50, send); expect(send).not.toHaveBeenCalled(); Object.defineProperty(navigator, 'doNotTrack', { value: null, configurable: true }); });
});

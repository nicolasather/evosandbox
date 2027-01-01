import { cooling } from '../ClickCooldown';

describe('click cooldown', () => {
  const press = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  it('lets one press of a button through per quarter second, and never holds the items back', () => {
    document.body.innerHTML = '<div id="root"><button id="a">a</button><button id="b">b</button><div class="item-wrap"><button class="item">stone</button></div></div>';
    const got: string[] = [];
    let t = 1000;
    const stop = cooling(document, () => t);
    document.getElementById('root')!.addEventListener('click', e => got.push((e.target as Element).textContent!));
    const a = document.getElementById('a')!, b = document.getElementById('b')!, item = document.querySelector('.item')!;
    press(a); t += 100; press(a); press(b); t += 100; press(a); t += 60; press(a); press(item); press(item);
    expect(got).toEqual(['a', 'b', 'a', 'stone', 'stone']);
    stop();
    press(a); press(a);
    expect(got).toHaveLength(7);
  });
});

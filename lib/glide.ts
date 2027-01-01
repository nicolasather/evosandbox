/* A mark that follows the pointer along a row of choices and settles back on the chosen one (owner, 01/01/2027).
   It only measures: --gx --gy --gw --gh and data-glide="on" (under the pointer) or "rest" (on the chosen one) on the
   row. app/_motion.css draws the mark. Use as a ref: <div ref={attachGlide} data-glide-kind="box">. */

const CHOSEN = '[data-on], [aria-selected="true"], [aria-pressed="true"], [aria-checked="true"]';

export function attachGlide(host: HTMLElement | null): (() => void) | undefined {
  if (!host) return;
  let over: HTMLElement | null = null;

  /** the choice of this row that the event came from */
  const choice = (from: EventTarget | null): HTMLElement | null => {
    let el = from instanceof Element ? from : null;
    while (el && el.parentElement !== host) el = el.parentElement;
    return el?.matches('button, label') ? (el as HTMLElement) : null;
  };

  const place = () => {
    const el = over?.isConnected ? over : Array.from(host.children).find((c): c is HTMLElement => c.matches(CHOSEN));
    if (!el || !el.offsetWidth) { host.dataset.glide = ''; return; }
    host.style.setProperty('--gx', `${el.offsetLeft}px`);
    host.style.setProperty('--gy', `${el.offsetTop}px`);
    host.style.setProperty('--gw', `${el.offsetWidth}px`);
    host.style.setProperty('--gh', `${el.offsetHeight}px`);
    host.dataset.glide = over ? 'on' : 'rest';
  };

  const point = (e: Event) => { const el = choice(e.target); if (el && el !== over) { over = el; place(); } };
  const leave = () => { over = null; place(); };
  const blur = (e: FocusEvent) => { if (!host.contains(e.relatedTarget as Node | null)) leave(); };

  host.dataset.glide = '';
  host.addEventListener('pointerover', point);
  host.addEventListener('pointerleave', leave);
  host.addEventListener('focusin', point);
  host.addEventListener('focusout', blur);
  const changes = new MutationObserver(place);
  changes.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-on', 'aria-selected', 'aria-pressed', 'aria-checked'] });
  const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
  size?.observe(host);
  place();

  return () => {
    host.removeEventListener('pointerover', point);
    host.removeEventListener('pointerleave', leave);
    host.removeEventListener('focusin', point);
    host.removeEventListener('focusout', blur);
    changes.disconnect();
    size?.disconnect();
  };
}

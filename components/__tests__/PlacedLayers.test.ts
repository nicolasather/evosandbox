import { readFileSync } from 'fs';
import { join } from 'path';

const css = (f: string) => readFileSync(join(process.cwd(), 'app', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** _cinematic.css is imported after these sheets, so a `position` there silently beats theirs. */
describe('floating layers keep the placement their own sheet gives them', () => {
  const rules = [...css('_cinematic.css').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  it.each(['.wb-rail', '.tech-reveal', '.wg-card'])('%s is not re-positioned later', cls => {
    const hits = rules.filter(([, sel, body]) => sel.split(',').some(s => s.trim() === cls) && /(^|;)\s*position\s*:/.test(body));
    expect(hits).toHaveLength(0);
  });
});

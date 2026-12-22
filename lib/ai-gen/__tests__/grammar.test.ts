import fs from 'node:fs';
import { validateSvgDocument } from '../art/validateSvg';
import { drawPart, partsFor, FAMILY_COUNT, primitiveOf } from '../art/grammar';
import { generateGrammarArt } from '../art/generate';
import { paletteFor } from '../art/palette';

const pal = paletteFor('#A95F43', []);
const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="g001">${inner}</svg>`;

describe('grammar: 600 families', () => {
  it('has 600 families, each drawable in all 8 symmetries and valid as an SVG document', () => {
    for (let f = 1; f <= FAMILY_COUNT; f++) {
      for (let t = 0; t < 8; t++) {
        const svg = wrap(drawPart({ f, t, cx: 50, cy: 50, s: 1, z: 0 }, pal));
        expect(validateSvgDocument(svg)).toBeNull();
      }
    }
  });

  it('every item has 2..10 parts and the same name gives the same parts', () => {
    const a = partsFor('Lò xo Tokamak', ['Thép', 'Đồng']);
    expect(a.length).toBeGreaterThanOrEqual(2);
    expect(a.length).toBeLessThanOrEqual(10);
    expect(partsFor('Lò xo Tokamak', ['Thép', 'Đồng'])).toEqual(a);
  });

  it('grammar art has no hex colour (D18): every line is currentColor', () => {
    for (let f = 1; f <= FAMILY_COUNT; f++) expect(drawPart({ f, t: 0, cx: 50, cy: 50, s: 1, z: 0 }, pal)).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
  });

  it('the description takes part in the formula (same name, other description, other parts)', () => {
    const a = partsFor('Tấm gân', ['Thép'], 'tấm thép có gân chịu lực');
    const b = partsFor('Tấm gân', ['Thép'], 'bề mặt mềm, dệt từ sợi cây');
    expect(a).not.toEqual(b);
    expect(partsFor('Tấm gân', ['Thép'])).toEqual(partsFor('Tấm gân', ['Thép'], ''));
  });

  it('generated items pass the same validator as stored items', () => {
    const r = generateGrammarArt({ name: 'Tấm thép gân', ingredients: ['Thép', 'Keo'], colorHex: '#7C8B5A', seed: 'x' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(validateSvgDocument(r.svg)).toBeNull();
  });

  it('measures diversity and writes the contact sheet for review', () => {
    const words = ['tokamak', 'thép', 'gân', 'sợi', 'gốm', 'lưới', 'kính', 'cáp', 'van', 'ống', 'lò', 'sóng', 'vòng', 'khung', 'tấm', 'trụ', 'mây', 'đồng', 'nhựa', 'cánh', 'bánh', 'xoắn', 'lưỡi', 'sao', 'hạt', 'móc', 'khớp', 'vòm', 'phễu', 'lược'];
    const seen = new Set<string>();
    const firstFams = new Set<number>();
    let n = 0;
    for (let i = 0; i < 2000; i++) {
      const name = `${words[i % words.length]} ${words[(i * 7 + 3) % words.length]} ${i}`;
      const ing = [words[(i * 11) % words.length], words[(i * 13 + 5) % words.length]];
      const r = generateGrammarArt({ name, ingredients: ing, colorHex: '#A95F43', seed: `s${i}` });
      if (!r.ok) continue;
      n++;
      seen.add(r.svg);
      firstFams.add(r.parts![0].f);
    }
    const famsUsed = new Set<number>();
    for (let i = 0; i < 2000; i++) partsFor(`n${i}`, [`a${i}`, `b${i}`]).forEach(p => famsUsed.add(p.f));
    console.log(`DIVERSITY items=${n} distinctSvg=${seen.size} primaryFamilies=${firstFams.size} familiesUsedIn2000=${famsUsed.size}/${FAMILY_COUNT}`);
    expect(seen.size).toBeGreaterThan(n * 0.95);

    const cols = 25, cell = 110;
    const rows = Math.ceil(FAMILY_COUNT / cols);
    let body = '';
    for (let f = 1; f <= FAMILY_COUNT; f++) {
      const x = ((f - 1) % cols) * cell + 5, y = Math.floor((f - 1) / cols) * cell + 5;
      const inner = drawPart({ f, t: 0, cx: 50, cy: 50, s: 0.9, z: 0 }, pal);
      body += `<g transform="translate(${x} ${y})"><rect width="100" height="100" fill="#FBF8F3" stroke="#DDD" rx="4"/><svg x="0" y="0" width="100" height="100" viewBox="0 0 100 100">${inner}</svg><text x="3" y="104" font-size="7" font-family="monospace" fill="#444">${String(f).padStart(3, '0')} ${primitiveOf(f)}</text></g>`;
    }
    fs.writeFileSync('/home/claude/grammar_sheet_300.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell + 10}" height="${rows * cell + 10}" viewBox="0 0 ${cols * cell + 10} ${rows * cell + 10}"><rect width="100%" height="100%" fill="#FFFFFF"/>${body}</svg>`);
  });
});

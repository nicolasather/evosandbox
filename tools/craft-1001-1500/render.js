// node render.js <art.json> <out_prefix> [cols]  -> <prefix>_2d.png và <prefix>_25d.png
const fs = require('fs'); const { chromium } = require('playwright');
const [,, jsonPath, prefix, colsArg] = process.argv; const cols = +(colsArg || 10);
const art = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
function cell(name, inner, mode) {
  let body = inner;
  if (mode === '25d') {
    // tách các nhóm data-z, dịch theo z để thấy độ sâu; lớp dưới nhạt hơn
    const re = /<g data-z="(-?\d+)">([\s\S]*?)<\/g>/g; let m, layers = [];
    while ((m = re.exec(inner))) layers.push([+m[1], m[2]]);
    layers.sort((a, b) => a[0] - b[0]);
    body = layers.map(([z, s]) => `<g transform="translate(${z*0.45},${-z*0.45})" opacity="${z===0?0.55:1}">${s}</g>`).join('');
    body = `<g transform="translate(-2,3)" opacity="0.18" stroke-width="5">${layers[0]?layers[0][1]:''}</g>` + body;
  }
  return `<div class="c"><svg viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg><div class="n">${name}</div></div>`;
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: cols * 150 + 20, height: 800 }, deviceScaleFactor: 1 });
  for (const mode of ['2d', '25d']) {
    const html = `<style>body{margin:8px;background:#fff;color:#1b1b1b;font:12px sans-serif}.g{display:grid;grid-template-columns:repeat(${cols},150px);gap:4px}.c{border:1px solid #ddd;text-align:center;padding:4px;height:158px}.n{margin-top:2px}</style><div class="g">${Object.entries(art).map(([k, v]) => cell(k, v, mode)).join('')}</div>`;
    await p.setContent(html); await p.screenshot({ path: `${prefix}_${mode}.png`, fullPage: true });
  }
  await b.close();
})();

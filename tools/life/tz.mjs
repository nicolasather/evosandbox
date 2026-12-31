// node tools/life/tz.mjs TZ-LOOKUP-DIR > tz.json : which clock each half degree of the Earth follows (npm tz-lookup, CC0)
import { createRequire } from 'node:module'; const tz = createRequire(import.meta.url)(process.argv[2]), names = [], grid = [];
for (let y = 0; y < 360; y++) for (let x = 0; x < 720; x++) { const n = tz(90 - (y + 0.5) / 2, (x + 0.5) / 2 - 180); let i = names.indexOf(n); if (i < 0) i = names.push(n) - 1; grid.push(i); }
process.stdout.write(JSON.stringify({ names, grid }));

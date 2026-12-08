import fs from 'fs';
import path from 'path';

// Ids published through the verified-content pipeline (data/nodes/v3_*.json). The legacy fixed-count
// baselines in several tests exclude them, so each new batch needs no test edit.
const dir = path.join(process.cwd(), 'data', 'nodes');
export const VERIFIED_IDS: string[] = fs.readdirSync(dir)
  .filter(f => /^v3_.*\.json$/.test(f))
  .flatMap(f => (JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as { id: string }[]).map(n => n.id));

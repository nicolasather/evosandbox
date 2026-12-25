// lets plain node import the repo's TypeScript: "@/..." aliases, extensionless paths, JSON imports
import { existsSync, statSync, readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = process.env.REPO ?? fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
const file = p => existsSync(p) && statSync(p).isFile();
export async function resolve(spec, ctx, next) {
  let p = null;
  if (spec.startsWith('@/')) p = `${ROOT}/${spec.slice(2)}`;
  else if (spec.startsWith('.') && ctx.parentURL) p = fileURLToPath(new URL(spec, ctx.parentURL));
  if (p) for (const c of [p, `${p}.ts`, `${p}.tsx`, `${p}.json`, `${p}/index.ts`]) if (file(c)) return { url: pathToFileURL(c).href, shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.endsWith('.json')) return { format: 'module', source: `export default ${readFileSync(fileURLToPath(url), 'utf8')}`, shortCircuit: true };
  return next(url, ctx);
}

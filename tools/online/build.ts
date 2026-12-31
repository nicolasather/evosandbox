/* Bundles the edge function: `npx tsx tools/online/build.ts`, then deploy supabase/functions/online/index.js. */
import { buildSync } from 'esbuild';

buildSync({ entryPoints: ['tools/online/edge.ts'], outfile: 'supabase/functions/online/index.js', bundle: true, format: 'esm', external: ['npm:*'], minify: true, tsconfig: 'tsconfig.json' });

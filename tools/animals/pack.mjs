/* Makes the animals small enough for the web: node tools/animals/pack.mjs <folder with the original .glb> [name ...]
   Out: public/animals/<name>.glb. Fewer triangles, pictures of 2048 px in webp, packed numbers (meshopt). The originals (8 to 40 MB each) are not in
   the repository; where they come from stands in lib/life/animals.ts and README.md. The five made here come out of tools/animals/sculpt.
   Then: python3 -I tools/animals/split.py public/animals
   Needs, once: npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer draco3dgltf sharp */
import fs from 'node:fs';
import path from 'node:path';
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, dequantize, prune, quantize, reorder, simplify, textureCompress, transformMesh, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';

const [from, ...names] = process.argv.slice(2), out = 'public/animals';
if (!from || !fs.existsSync(from)) { console.error('Folder with the original .glb not found. Give it as the first word.'); process.exit(1); }
const list = JSON.parse(fs.readFileSync('tools/animals/models.json', 'utf8'));
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]); fs.mkdirSync(out, { recursive: true });
const io = new NodeIO().setLogger(new Logger(Logger.Verbosity.ERROR)).registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
for (const m of list) {
  if (names.length && !names.includes(m.id)) continue; const file = path.join(from, m.file); if (!fs.existsSync(file)) { console.log(`${m.id}: ${m.file} is missing`); continue; }
  const doc = await io.read(file), root = doc.setLogger(new Logger(Logger.Verbosity.ERROR)).getRoot(); await doc.transform(dequantize()); let tris = 0; for (const q of root.listMeshes()) for (const p of q.listPrimitives()) tris += (p.getIndices()?.getCount() ?? 0) / 3;
  // stands on the ground, looks along +z, true size in metres
  const mats = m.turn ?? [1, 0, 0, 0, 1, 0, 0, 0, 1], M = [mats[0], mats[3], mats[6], 0, mats[1], mats[4], mats[7], 0, mats[2], mats[5], mats[8], 0, 0, 0, 0, 1];
  for (const n of root.listNodes()) { const q = n.getMesh(); if (q) { transformMesh(q, n.getWorldMatrix()); transformMesh(q, M); } } for (const n of root.listNodes()) n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of root.listMeshes()) for (const p of q.listPrimitives()) { const a = p.getAttribute('POSITION'), x = a.getMin([]), y = a.getMax([]); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], x[i]); hi[i] = Math.max(hi[i], y[i]); } }
  const s = m.size[1] / (hi['xyz'.indexOf(m.size[0])] - lo['xyz'.indexOf(m.size[0])]), S = [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, (-s * (lo[0] + hi[0])) / 2, -s * lo[1], (-s * (lo[2] + hi[2])) / 2, 1]; for (const q of root.listMeshes()) transformMesh(q, S);
  await doc.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, (m.tris ?? 90000) / tris), error: 0.002 }), prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /baseColor/, resize: [2048, 2048], quality: 84 }), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /normal/, resize: [2048, 2048], quality: 82 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /metallic|occlusion|emissive/, resize: [512, 512], quality: 80 }), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeTexcoord: 12, quantizeNormal: 10 }));
  for (const e of root.listExtensionsUsed()) if (/draco/i.test(e.extensionName)) e.dispose(); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER }); doc.createExtension(EXTTextureWebP).setRequired(true);
  const to = `${out}/${m.id}.glb`; await io.write(to, doc); let now = 0; for (const q of root.listMeshes()) for (const p of q.listPrimitives()) now += p.getIndices().getCount() / 3;
  console.log(`${m.id}: ${Math.round(tris)} -> ${now} triangles, ${(fs.statSync(file).size / 1e6).toFixed(1)} -> ${(fs.statSync(to).size / 1e6).toFixed(2)} MB, box ${[0, 1, 2].map(i => (s * (hi[i] - lo[i])).toFixed(2)).join(' x ')} m`);
}

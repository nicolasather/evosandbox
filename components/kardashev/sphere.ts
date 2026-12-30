import * as THREE from 'three';

/** THREE.SphereGeometry(1, across, down), number for number, written straight into the lists the card takes: ten times as fast for a fine one. */
export function sphere(across: number, down: number): THREE.BufferGeometry {
  const row = across + 1, n = row * (down + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const cos = new Float64Array(row), sin = new Float64Array(row);
  for (let x = 0; x < row; x++) { cos[x] = Math.cos((x / across) * Math.PI * 2); sin[x] = Math.sin((x / across) * Math.PI * 2); }
  for (let y = 0, k = 0; y <= down; y++) {
    const v = y / down, up = Math.cos(v * Math.PI), out = Math.sin(v * Math.PI), shift = y === 0 ? 0.5 / across : y === down ? -0.5 / across : 0;
    for (let x = 0; x < row; x++, k++) {
      const px = -cos[x] * out, pz = sin[x] * out, size = Math.sqrt(px * px + up * up + pz * pz) || 1;
      pos[k * 3] = px; pos[k * 3 + 1] = up; pos[k * 3 + 2] = pz;
      nor[k * 3] = px / size; nor[k * 3 + 1] = up / size; nor[k * 3 + 2] = pz / size;
      uv[k * 2] = x / across + shift; uv[k * 2 + 1] = 1 - v;
    }
  }
  const idx = new (n > 65535 ? Uint32Array : Uint16Array)((down - 1) * across * 6); let i = 0;
  for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
    const a = y * row + x + 1, b = y * row + x, c = (y + 1) * row + x, d = (y + 1) * row + x + 1;
    if (y !== 0) { idx[i++] = a; idx[i++] = b; idx[i++] = d; }
    if (y !== down - 1) { idx[i++] = b; idx[i++] = c; idx[i++] = d; }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

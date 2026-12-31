import { lookAt } from '@/lib/life/food';
/** the portrait of a creature: one of our own 3D models, drawn beforehand (tools/life/looks.py), so that a page full of them costs nothing */
export function Look({ id, size, dim }: { id: string; size: number; dim?: boolean }) {
  const a = lookAt(id); if (!a) return null;
  return <i aria-hidden="true" style={{ display: 'block', flex: 'none', width: size, height: size, backgroundImage: `url(/life/look/${a.sheet}.webp)`, backgroundSize: `${a.cols * size}px ${a.cols * size}px`, backgroundPosition: `${-a.x * size}px ${-a.y * size}px`, opacity: dim ? 0.25 : 1, transition: 'opacity .3s' }} />;
}

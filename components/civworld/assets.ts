/* Phase 1 graphics purge: the sprite loader (AssetStore/ASSET_SPECS) is gone.
   Only the two pure helpers below remain; they have no rendering role and are
   covered by lib/civ integration tests. The placeholder renderer draws flat
   colours from simulation state and never touches image files. */

export interface AssetSpec {
  url: string;
  w: number;
  h: number;
  frames?: number;
  fps?: number;
}

/** A sheet that does not match its contract is reported and replaced by the placeholder instead of being drawn wrongly. */
export function validateSheet(spec: AssetSpec, naturalW: number, naturalH: number): string | null {
  const frames = spec.frames ?? 1;
  if (naturalH < spec.h) return `height ${naturalH} is smaller than the ${spec.h}px cell`;
  if (frames > 1 && naturalW < spec.w * frames && naturalH < spec.h * frames)
    return `width ${naturalW} holds fewer than ${frames} frames of ${spec.w}px`;
  if (frames <= 1 && naturalW < spec.w)
    return `width ${naturalW} is smaller than the ${spec.w}px cell`;
  return null;
}

/** Frame to draw for a looping sheet: strictly in order, and always frame 0 (the static fallback) when animation is off. */
export function animFrame(frames: number, fps: number, nowMs: number, animate: boolean): number {
  if (!animate || frames <= 1) return 0;
  return Math.floor((nowMs / 1000) * fps) % frames;
}

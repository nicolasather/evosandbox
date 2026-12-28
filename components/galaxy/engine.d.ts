export interface GalaxyOptions {
  /** where the player's world stands on the scale */
  k: number;
  /** how bright the night side of the player's Earth is, 0 to 1 */
  lights: number;
  /** the stars are there */
  onReady?: () => void;
  /** the eye has come back to our own Sun: the solar system takes over, seen from this side; a world, if one was asked for */
  onHome: (az: number, el: number, world?: string) => void;
  /** the scale while the road from 2 to 3 plays */
  onScale?: (k: number) => void;
  onPlay?: (on: boolean) => void;
  /** how wide the view is, in words */
  onSpan?: (text: string) => void;
  /** the picture is gone: no stars, or no graphics */
  onLost?: () => void;
  /** words on the page that names must not run into */
  beside?: () => (HTMLElement | null)[];
  /** puts a handle on the window for the checks in a browser */
  test?: boolean;
}
export interface GalaxyHandle {
  /** show it, coming in from the solar system; `far`: on to the whole galaxy, `play`: run the road from 2 to 3 */
  enter(from: { az: number; el: number; far?: boolean; play?: boolean }): void;
  /** nobody looks: stop drawing */
  rest(): void;
  whole(): void; play(): void; pause(): void;
  /** 2 to 3; null = the player's own present */
  setScale(k: number | null): void;
  stop(): void;
}
/** Draws the galaxy into `root`. Throws when the browser has no WebGL. */
export function mountGalaxy(root: HTMLElement, opts: GalaxyOptions): GalaxyHandle;

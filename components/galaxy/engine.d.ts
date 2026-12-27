export interface GalaxyOptions {
  /** where the player's world stands on the scale */
  k: number;
  /** the line about the year, as the Earth tab writes it */
  year: string;
  /** how bright the night side of the player's Earth is, 0 to 1 */
  lights: number;
  onClose: () => void;
  /** puts a handle on the window for the checks in a browser */
  test?: boolean;
}
/** Draws the galaxy into `root` and gives back what takes it away again. Throws when the browser has no WebGL. */
export function mountGalaxy(root: HTMLElement, opts: GalaxyOptions): () => void;

import type { ModeDefinition } from './types';

/** Evolution Sandbox is a Merging-only game. The other eight modes (Survival, Civilization, Archaeologist,
 *  Decipher, Escape Room, Alien Archaeology, Reverse Evolution, Minimum Path) moved to
 *  https://github.com/nicolasather/other9modes together with Tech Sudoku and the Mega Challenge. The `ModeId` type
 *  still names them so saved profiles and packet files keep one spelling for every id. */
export const MODES: ModeDefinition[] = [
  {
    id: 'main-evolution',
    title: 'Main Evolution',
    subtitle: 'The Timeline',
    description: 'Combine raw materials into everything people have made, in the order humanity actually reached them.',
    status: 'available',
    saveKey: 'evo.sandbox.v1',
  },
];

export function getMode(id: string): ModeDefinition | undefined {
  return MODES.find(m => m.id === id);
}

export function availableModes(): ModeDefinition[] {
  return MODES.filter(m => m.status === 'available');
}

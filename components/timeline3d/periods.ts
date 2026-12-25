/* WHAT THE WORLD LOOKED LIKE, year by year. Each line holds from its year until the next one: climate, ground, road, light and
   how thickly people lived. The road goes where the news of its day was made, so one line may stand for a leading region.
   To add a background: put a line in here (in order of year), and things that belong to it in scenery.ts. Nothing else to change. */

export interface Period {
  /** first year, negative = BCE */ from: number;
  /** what one sees, in a few words; it must never name an item */ says: string;
  /** ground, light and dark tone */ a: string; b: string;
  /** 0..1 */ snow?: number; field?: number; /** trodden or paved ground between the houses */ yard?: number;
  /** 0 footpath, 1 cart track, 2 great flat stones, 3 mud with ruts, 4 cobbles, 5 rolled gravel, 6 plain asphalt, 7 marked asphalt, 8 light */ road: number; /** half width */ w: number;
  /** built-up 0..1 */ town: number; /** share of high buildings among them */ tall?: number; trees: number;
  /** daylight 0 (night)..1 */ day: number; /** haze near the ground and top of the sky by day */ haze: string; sky: string; /** smoke in the air 0..1 */ smog?: number;
  /** street and window light at night: 0 none, .25 oil, .5 gas, 1 electric */ lamps?: number; rail?: number;
}
const P = (from: number, says: string, p: Omit<Period, 'from' | 'says'>): Period => ({ from, says, ...p });

export const PERIODS: readonly Period[] = [
  P(-4e6, 'East African savanna. A volcano smokes on the horizon.', { a: '#a8904f', b: '#6f6a35', road: 0, w: 0.7, town: 0, trees: 0.16, day: 1, haze: '#d9bf90', sky: '#5b8fc0' }),
  P(-1900000, 'Open grassland, drying out. Fewer trees every century.', { a: '#b89a55', b: '#80723a', road: 0, w: 0.7, town: 0, trees: 0.1, day: 0.9, haze: '#dfbd86', sky: '#5e8db8' }),
  P(-1000000, 'The first camp fires in the dusk.', { a: '#94844a', b: '#5c5a30', road: 0, w: 0.7, town: 0.05, trees: 0.16, day: 0.34, haze: '#c08a5c', sky: '#33476e' }),
  P(-420000, 'Cool woods. Windbreaks of branches beside the hearth.', { a: '#7c8344', b: '#46552b', road: 0, w: 0.7, town: 0.08, trees: 0.36, day: 0.75, haze: '#b9c0ae', sky: '#5e87a8' }),
  P(-190000, 'A long ice age. Cold steppe and thin birches.', { a: '#97946a', b: '#6a6c4b', snow: 0.35, road: 0, w: 0.7, town: 0.06, trees: 0.12, day: 0.7, haze: '#c5cdd2', sky: '#7093ad' }),
  P(-130000, 'A warm spell. Deep forest reaches far north.', { a: '#68803a', b: '#3d5524', road: 0, w: 0.7, town: 0.07, trees: 0.5, day: 1, haze: '#bcd0ba', sky: '#4f8dc0' }),
  P(-72000, 'The cold returns. Dry coasts and yellow grass.', { a: '#a39a60', b: '#6f6c42', snow: 0.12, road: 0, w: 0.7, town: 0.08, trees: 0.16, day: 0.85, haze: '#d2cbb4', sky: '#6695b5' }),
  P(-45000, 'Mammoth steppe. Hide tents, long nights.', { a: '#8f8d64', b: '#696a4a', snow: 0.42, road: 0, w: 0.8, town: 0.12, trees: 0.07, day: 0.42, haze: '#a99fa0', sky: '#3f5677' }),
  P(-26000, 'The coldest age. Ice stands a mile high to the north.', { a: '#a8a98f', b: '#85876c', snow: 0.95, road: 0, w: 0.8, town: 0.09, trees: 0.015, day: 0.72, haze: '#cfdbe6', sky: '#6f9bc4' }),
  P(-17000, 'The ice begins to melt. Huts built of great bones.', { a: '#97986c', b: '#6d7148', snow: 0.62, road: 0, w: 0.8, town: 0.12, trees: 0.05, day: 0.86, haze: '#cbd6dc', sky: '#6b9cc2' }),
  P(-12700, 'Sudden warmth. Birch and pine move in.', { a: '#7f8f4a', b: '#52652f', snow: 0.08, road: 0, w: 0.8, town: 0.13, trees: 0.34, day: 1, haze: '#c4d3cc', sky: '#5a96c6' }),
  P(-10900, 'A thousand years of frost come back.', { a: '#918f66', b: '#6b6d49', snow: 0.6, road: 0, w: 0.8, town: 0.12, trees: 0.12, day: 0.6, haze: '#b9c3cc', sky: '#64859f' }),
  P(-9700, 'The long summer starts. Carved pillars on a hill.', { a: '#93954d', b: '#667235', field: 0.05, road: 0, w: 0.9, town: 0.15, trees: 0.22, day: 1, haze: '#d6d2ae', sky: '#4f92c8' }),
  P(-8500, 'Round houses of mud, and the first sown ground.', { a: '#a09450', b: '#747338', field: 0.25, yard: 0.3, road: 0, w: 1, town: 0.3, trees: 0.2, day: 1, haze: '#dccfa4', sky: '#5394c8' }),
  P(-7000, 'Packed towns of mud brick. One walks on the roofs.', { a: '#a8955a', b: '#7c743e', field: 0.42, yard: 0.5, road: 0, w: 1.1, town: 0.5, trees: 0.14, day: 0.95, haze: '#dfcb9c', sky: '#5c97c4' }),
  P(-5500, 'Watered fields, and long houses of timber.', { a: '#7f8c44', b: '#546a2d', field: 0.6, yard: 0.3, road: 0, w: 1.2, town: 0.34, trees: 0.26, day: 1, haze: '#ccd0a8', sky: '#5297c9' }),
  P(-4000, 'Great stones are raised for the dead.', { a: '#7a8b42', b: '#50672d', field: 0.62, yard: 0.3, road: 0, w: 1.3, town: 0.34, trees: 0.24, day: 0.8, haze: '#cdc6a4', sky: '#5089b6' }),
  P(-3500, 'River cities. Stepped temples above the brick.', { a: '#a99660', b: '#7d7a42', field: 0.75, yard: 0.6, road: 1, w: 1.6, town: 0.6, trees: 0.12, day: 0.92, haze: '#e2c993', sky: '#6399bd' }),
  P(-2650, 'Pyramids in the haze, palms by the water.', { a: '#c3a669', b: '#93884a', field: 0.62, yard: 0.5, road: 1, w: 1.8, town: 0.46, trees: 0.14, day: 1, haze: '#ebd09a', sky: '#5b9bc9' }),
  P(-2000, 'Palace towns, chariots on the tracks.', { a: '#b09a5c', b: '#7f7b41', field: 0.7, yard: 0.6, road: 1, w: 1.9, town: 0.58, trees: 0.16, day: 0.6, haze: '#e0a872', sky: '#4a6f97' }),
  P(-1190, 'The great cities burn and empty. Small farms remain.', { a: '#8b8a4c', b: '#5e6a35', field: 0.45, yard: 0.3, road: 0, w: 1.3, town: 0.24, trees: 0.28, day: 0.5, haze: '#b99a86', sky: '#49607d', smog: 0.35 }),
  P(-800, 'Round thatched houses, first temples of stone.', { a: '#7e8c45', b: '#53682f', field: 0.6, yard: 0.35, road: 1, w: 1.6, town: 0.36, trees: 0.28, day: 0.95, haze: '#cfd2ae', sky: '#4f94c8' }),
  P(-500, 'White columns, olive trees, a bright sea wind.', { a: '#a89c62', b: '#73793f', field: 0.55, yard: 0.6, road: 1, w: 2, town: 0.55, trees: 0.22, day: 1, haze: '#dcdcc4', sky: '#3f8fd0' }),
  P(-221, 'Long walls over the hills, straight paved roads.', { a: '#90904d', b: '#637037', field: 0.7, yard: 0.6, road: 2, w: 2.3, town: 0.56, trees: 0.2, day: 0.95, haze: '#d6d2ab', sky: '#4a92ca' }),
  P(27, 'Roman towns: red tiles, arches carrying water.', { a: '#99954f', b: '#6b7638', field: 0.75, yard: 0.8, road: 2, w: 2.6, town: 0.74, trees: 0.18, day: 0.7, haze: '#e3bd86', sky: '#4a7fb0', lamps: 0.15 }),
  P(476, 'Grass over the paving. Pagodas in the east.', { a: '#76873f', b: '#4a612a', field: 0.5, yard: 0.3, road: 3, w: 1.8, town: 0.3, trees: 0.36, day: 0.8, haze: '#c0c8b0', sky: '#5286ab' }),
  P(800, 'Market towns under wide domes.', { a: '#a2935a', b: '#6f7440', field: 0.6, yard: 0.5, road: 3, w: 1.9, town: 0.46, trees: 0.24, day: 0.55, haze: '#dda673', sky: '#41648f', lamps: 0.15 }),
  P(1066, 'Castles on the mounds, long narrow fields.', { a: '#76893d', b: '#4b642a', field: 0.85, yard: 0.4, road: 3, w: 1.9, town: 0.4, trees: 0.28, day: 0.95, haze: '#c6cfb4', sky: '#5492c2' }),
  P(1163, 'Cathedrals rise for a hundred years. Mills turn.', { a: '#7a8c40', b: '#4e672b', field: 0.88, yard: 0.6, road: 3, w: 2.1, town: 0.56, trees: 0.2, day: 0.9, haze: '#cdd0b2', sky: '#5191c4', lamps: 0.15 }),
  P(1348, 'Half the houses stand empty. Woods creep back.', { a: '#71803e', b: '#475c29', field: 0.5, yard: 0.45, road: 3, w: 1.9, town: 0.4, trees: 0.38, day: 0.45, haze: '#9d9c94', sky: '#4c5f74', lamps: 0.12 }),
  P(1420, 'Brick domes and painted timber streets.', { a: '#8b8f48', b: '#5a6c31', field: 0.8, yard: 0.75, road: 4, w: 2.3, town: 0.68, trees: 0.18, day: 0.85, haze: '#e0c795', sky: '#4b86b8', lamps: 0.2 }),
  P(1560, 'The Little Ice Age. Snow on steep gables.', { a: '#878a58', b: '#5f6a40', snow: 0.66, field: 0.7, yard: 0.75, road: 4, w: 2.4, town: 0.68, trees: 0.2, day: 0.6, haze: '#bcc3cb', sky: '#6a86a3', lamps: 0.25 }),
  P(1660, 'Gardens drawn with a ruler, mills on every dike.', { a: '#7d9042', b: '#50692d', field: 0.88, yard: 0.75, road: 4, w: 2.5, town: 0.66, trees: 0.2, day: 1, haze: '#ccd6c8', sky: '#4f95cc', lamps: 0.25 }),
  P(1712, 'Coal pits. Engines nod beside them.', { a: '#74843f', b: '#4b602b', field: 0.88, yard: 0.75, road: 4, w: 2.5, town: 0.62, trees: 0.2, day: 0.8, haze: '#bfc2b4', sky: '#5d87a6', smog: 0.15, lamps: 0.25 }),
  P(1771, 'Brick mills by the water, the first tall chimneys.', { a: '#6e7c3f', b: '#475a2b', field: 0.82, yard: 0.85, road: 5, w: 2.6, town: 0.72, tall: 0.05, trees: 0.16, day: 0.75, haze: '#b9b5a6', sky: '#62829a', smog: 0.35, lamps: 0.28 }),
  P(1807, 'Gas light in the streets. Soot on everything.', { a: '#69753e', b: '#44532b', field: 0.75, yard: 0.95, road: 5, w: 2.7, town: 0.8, tall: 0.08, trees: 0.12, day: 0.26, haze: '#8d7a68', sky: '#2c3a50', smog: 0.5, lamps: 0.5 }),
  P(1830, 'Rails beside the road. Smoke by day and by night.', { a: '#66713c', b: '#414f2a', field: 0.72, yard: 1, road: 5, w: 2.8, town: 0.84, tall: 0.08, trees: 0.12, day: 0.7, haze: '#a79f93', sky: '#647f93', smog: 0.6, lamps: 0.5, rail: 1 }),
  P(1851, 'Iron, glass and endless brick terraces.', { a: '#64703c', b: '#3f4e29', field: 0.66, yard: 1, road: 4, w: 2.9, town: 0.92, tall: 0.1, trees: 0.1, day: 0.62, haze: '#aa9580', sky: '#5a6f84', smog: 0.7, lamps: 0.5, rail: 1 }),
  P(1882, 'The first streets lit by wire.', { a: '#626d3b', b: '#3e4c29', field: 0.6, yard: 1, road: 4, w: 3, town: 0.95, tall: 0.05, trees: 0.1, day: 0.14, haze: '#5f5148', sky: '#161f33', smog: 0.6, lamps: 0.8, rail: 1 }),
  P(1903, 'Trams, tangled wires, the first steel towers.', { a: '#647039', b: '#404f28', field: 0.55, yard: 1, road: 6, w: 3.1, town: 1, tall: 0.15, trees: 0.1, day: 0.8, haze: '#c3ab8b', sky: '#5e84a4', smog: 0.5, lamps: 0.9, rail: 1 }),
  P(1920, 'Motor cars, picture palaces, coloured light.', { a: '#657239', b: '#415128', field: 0.5, yard: 1, road: 6, w: 3.3, town: 1, tall: 0.26, trees: 0.1, day: 0.08, haze: '#4d4146', sky: '#0f1629', smog: 0.35, lamps: 1, rail: 1 }),
  P(1930, 'Stepped towers. Pylons march over the fields.', { a: '#6b773b', b: '#46562a', field: 0.55, yard: 1, road: 7, w: 3.4, town: 1, tall: 0.42, trees: 0.12, day: 0.5, haze: '#cf9468', sky: '#3f5a82', smog: 0.35, lamps: 1, rail: 1 }),
  P(1940, 'Every window dark. A world at war.', { a: '#5f6a38', b: '#3d4b27', field: 0.6, yard: 1, road: 7, w: 3.4, town: 0.9, tall: 0.3, trees: 0.12, day: 0.06, haze: '#333a45', sky: '#0b1120', smog: 0.4, lamps: 0.12, rail: 1 }),
  P(1948, 'Rows of new houses, aerials on every roof.', { a: '#6f9140', b: '#4c6c2c', field: 0.3, yard: 0.75, road: 7, w: 3.6, town: 0.82, tall: 0.05, trees: 0.2, day: 1, haze: '#cfdad2', sky: '#4c98d2', smog: 0.12, lamps: 1 }),
  P(1957, 'Glass boxes, cooling towers, wide motorways.', { a: '#6d8a3f', b: '#4a672c', field: 0.35, yard: 0.9, road: 7, w: 4.2, town: 0.92, tall: 0.36, trees: 0.16, day: 0.9, haze: '#cdd2c8', sky: '#5297cb', smog: 0.22, lamps: 1 }),
  P(1967, 'A white rocket stands lit on its pad.', { a: '#728a43', b: '#4d682e', field: 0.35, yard: 0.9, road: 7, w: 4.2, town: 0.9, tall: 0.42, trees: 0.16, day: 0.3, haze: '#d08c62', sky: '#2b3f69', smog: 0.25, lamps: 1 }),
  P(1974, 'Concrete blocks, orange haze, neon.', { a: '#6f8142', b: '#4b612d', field: 0.35, yard: 1, road: 7, w: 4.2, town: 1, tall: 0.48, trees: 0.12, day: 0.07, haze: '#5a3f3a', sky: '#120f24', smog: 0.4, lamps: 1 }),
  P(1985, 'Mirror glass, dishes on the roofs.', { a: '#6e8a40', b: '#49672c', field: 0.35, yard: 1, road: 7, w: 4.3, town: 1, tall: 0.5, trees: 0.14, day: 0.85, haze: '#c9d0d0', sky: '#4f94cc', smog: 0.2, lamps: 1 }),
  P(1993, 'Phone masts, screens, a city that never sleeps.', { a: '#6c8a3f', b: '#48672b', field: 0.35, yard: 1, road: 7, w: 4.3, town: 1, tall: 0.55, trees: 0.14, day: 0.06, haze: '#33364f', sky: '#0b1026', smog: 0.15, lamps: 1 }),
  P(2005, 'Towers half a mile high, wind farms beyond.', { a: '#6b8c3f', b: '#47692b', field: 0.4, yard: 1, road: 7, w: 4.4, town: 1, tall: 0.58, trees: 0.16, day: 0.46, haze: '#d99f76', sky: '#40628f', smog: 0.12, lamps: 1 }),
  P(2018, 'Solar fields, quiet cars, small drones.', { a: '#698e40', b: '#446b2b', field: 0.4, yard: 1, road: 7, w: 4.4, town: 1, tall: 0.56, trees: 0.22, day: 1, haze: '#cfdcdc', sky: '#4297d6', lamps: 1 }),
  P(2031, 'A guess: gardens climb the towers.', { a: '#639341', b: '#3e702c', field: 0.35, yard: 0.85, road: 8, w: 4.2, town: 1, tall: 0.6, trees: 0.34, day: 0.95, haze: '#c9e0da', sky: '#3f9ad6', lamps: 1 }),
  P(2060, 'A guess: silent trains on high rails.', { a: '#5f9443', b: '#3a712e', field: 0.3, yard: 0.8, road: 8, w: 4.2, town: 1, tall: 0.62, trees: 0.36, day: 0.4, haze: '#d8a98c', sky: '#2f5a8c', lamps: 1 }),
  P(2100, 'A guess: a thread from the ground to the stars.', { a: '#5b9446', b: '#387230', field: 0.25, yard: 0.8, road: 8, w: 4.2, town: 1, tall: 0.64, trees: 0.38, day: 0.1, haze: '#2c4358', sky: '#0a1530', lamps: 1 }),
  P(2220, 'A guess: a bright ring across the sky.', { a: '#579447', b: '#357231', field: 0.2, yard: 0.75, road: 8, w: 4.2, town: 1, tall: 0.66, trees: 0.42, day: 0.75, haze: '#bfe0de', sky: '#2f86c8', lamps: 1 }),
  P(2500, 'A guess: garden cities under a crowded sky.', { a: '#549548', b: '#327332', field: 0.15, yard: 0.7, road: 8, w: 4.2, town: 1, tall: 0.7, trees: 0.46, day: 0.08, haze: '#27405a', sky: '#070f26', lamps: 1 }),
  P(2850, 'A guess: towns that hang among bright stations.', { a: '#4f9350', b: '#2f7038', field: 0.12, yard: 0.65, road: 8, w: 4.2, town: 1, tall: 0.74, trees: 0.5, day: 0.7, haze: '#b9d9e4', sky: '#2a74bd', lamps: 1 }),
  P(3200, 'A guess: lights of far ships fill the night.', { a: '#47904f', b: '#2b6c3a', field: 0.1, yard: 0.6, road: 8, w: 4.2, town: 1, tall: 0.78, trees: 0.54, day: 0.05, haze: '#1c2f52', sky: '#04081c', lamps: 1 }),
];
export function periodAt(year: number): Period { let lo = 0, hi = PERIODS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (PERIODS[m].from <= year) lo = m; else hi = m - 1; } return PERIODS[lo]; }

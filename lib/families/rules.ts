/* Routing rules for the 40 visual families (data/visual-families.csv, v3 bundle).
   Every item gets exactly one family by a fixed scoring rule, so the result is deterministic and easy to audit:
     score(family) = sum of tag weights + sum of name-keyword weights + category weight
     winner        = highest score; ties go to the family listed first in TIE_ORDER
     no signal     = the category default (DEFAULT_BY_CAT)
   Nothing here changes an item id, a recipe, a save or a discovery: it only decides which palette and silhouette family an item is painted with. */

export type FamilyId = string; // '01'..'40'

/** Tags that point at a family. Content-group tags (the 25-item sets) are strong; generic tags are weak. */
export const TAG_FAMILY: Record<string, [FamilyId, number]> = {
  // 01 raw stone, minerals, earth and pigments
  mineral: ['01', 5], natural_colorants: ['01', 5], lithic: ['01', 3], raw: ['01', 1], starting: ['01', 0],
  // 02 flaked stone tools
  oldowan: ['02', 5], acheulean: ['02', 5], percussion: ['02', 4], edge: ['02', 3], butchery: ['02', 2],
  // 03 bone, antler, shell
  bone: ['03', 5], hafting: ['04', 3],
  // 04 timber and woodwork
  woodworking: ['04', 5], woodworking_exp28: ['04', 5], saw: ['04', 4], plane: ['04', 4], turning: ['04', 3],
  // 05 fibre, cordage, basketry
  cordage_and_rope: ['05', 6], basket_and_reedwork: ['05', 6], fibre: ['05', 4], fiber_flax_silk: ['05', 5], reed: ['05', 1],
  // 06 textiles
  linen_textile: ['06', 6], wool_manufacture: ['06', 6], wool_cotton_textiles: ['06', 6], textile: ['06', 6], textile_machines_exp28: ['06', 6], dyes_garments: ['06', 6],
  weaving: ['06', 5], loom: ['06', 5], spinning: ['06', 5], carding: ['06', 5], shuttle: ['06', 5], lace: ['06', 5], clothing: ['06', 4], clothing_exp28: ['06', 4],
  // 07 hide, leather, fur
  leather_crafting: ['07', 6], hide: ['07', 5],
  // 08 plants, seeds, cultivation
  cereal_cultivation: ['08', 6], fields_soil: ['08', 6], ploughing_systems: ['08', 6], harvest_processing: ['08', 5], healing_plants: ['08', 5],
  farming: ['08', 4], farming_exp28: ['08', 5], agriculture: ['08', 4], harvesting: ['08', 5], harvesting_exp28: ['08', 5], plant: ['08', 4], plants: ['08', 4], seed: ['08', 5],
  // 09 food, cooking, preservation
  food_drying: ['09', 6], fermented_foods: ['09', 6], cooking_equipment: ['09', 6], milling_baking: ['09', 6], food_storage: ['09', 6], fermentation_ancient: ['09', 6], preservation_ancient: ['09', 6],
  food: ['09', 4], food_exp28: ['09', 5], preservation: ['09', 4], milling: ['09', 3], mill: ['09', 2], mills_exp28: ['09', 2],
  // 10 ceramics
  clay_vessels: ['10', 6], pottery_kilns: ['10', 6], vessel: ['10', 5], pottery: ['10', 5],
  // 11 earth construction / brick
  architectural_ceramics: ['11', 6], earth_construction: ['11', 6],
  // 12 stone architecture
  stone_construction: ['12', 6], stone_architecture_ancient: ['12', 6], defence_fortifications: ['12', 4], structural: ['12', 2],
  // 13 timber architecture
  timber_joinery: ['13', 6], roofing: ['13', 4], shelter: ['13', 3], insulation: ['13', 2], building: ['13', 2], built: ['13', 2],
  // 14 settlement & civic infrastructure
  urban_housing: ['14', 6], city_infrastructure: ['14', 6], city: ['14', 4], urban: ['14', 4],
  // 15 waterworks
  irrigation_works: ['15', 6], irrigation_civilizations: ['15', 6], public_water_systems: ['15', 6], water_collection: ['15', 6], sanitation_urban: ['15', 6],
  sanitation: ['15', 5], sanitation_exp28: ['15', 5], toilet: ['15', 5], irrigation: ['15', 5], waterworks_exp28: ['15', 5], waterways: ['15', 4], waterways_exp28: ['15', 4],
  water_lifting: ['15', 5], water_lifting_exp28: ['15', 5], pump: ['15', 4], water: ['15', 2], hydraulics: ['15', 3],
  // 16 boats and maritime
  sail_technology: ['16', 6], watercraft_hulls: ['16', 6], river_boats: ['16', 6], sea_vessels: ['16', 6], ships: ['16', 5], ships_exp28: ['16', 5], naval: ['16', 4], naval_exp28: ['16', 4], maritime: ['16', 5], sea: ['16', 3], lighthouse: ['16', 3],
  // 17 roads, bridges, land transport
  roads_land: ['17', 6], road_making: ['17', 6], bridges_and_spans: ['17', 6], bridges_water_crossings: ['17', 6], wheel_carts: ['17', 6], railway_mechanics: ['17', 6],
  transport: ['17', 4], transport_exp28: ['17', 4], mobility: ['17', 3], bicycle: ['17', 5], harness: ['17', 3], harness_exp28: ['17', 3],
  // 18 animals, livestock
  pastoral_tools: ['18', 6], draft_animals_ancient: ['18', 6], animal: ['18', 5], draft_animals: ['18', 5], hunting: ['18', 2],
  // 19 fire, hearth, thermal
  fire: ['19', 5], hearth: ['19', 4], furnace: ['19', 4], pyrotechnology: ['19', 4], heating: ['19', 4], heating_exp28: ['19', 4], cooling: ['19', 2], cooling_exp28: ['19', 2], thermal: ['19', 1], cold: ['19', 0],
  // 20 ores, mining, metallurgy
  ore_mines: ['20', 6], copper_technology: ['20', 6], copper_fabrication: ['20', 6], bronze_industry: ['20', 6], iron_industry: ['20', 6], iron_blacksmithing: ['20', 6],
  metallurgy: ['20', 5], metallurgy_exp28: ['20', 5], metals_exp28: ['20', 5], mining: ['20', 5], mining_exp28: ['20', 5], metal: ['20', 3], alloy: ['20', 4], iron: ['20', 4], bronze: ['20', 4], brass: ['20', 4],
  // 21 metal tools, weapons, fittings
  weapon: ['21', 5], arms: ['21', 5], arms_exp28: ['21', 5], armour: ['21', 5], shield: ['21', 5], siege: ['21', 4], siege_engines_exp28: ['21', 4], fastener: ['21', 4], gunpowder: ['21', 3], gunpowder_exp28: ['21', 3],
  // 22 mechanisms
  mechanism: ['22', 6], ancient_mechanics: ['22', 6], hydraulic_machines_ancient: ['22', 5], machine: ['22', 4], machines: ['22', 4], machines_exp28: ['22', 4], machine_element: ['22', 5], machine_tools_exp28: ['22', 5],
  lifting: ['22', 4], lever: ['22', 5], screw: ['22', 4], press: ['22', 3], valve: ['22', 4], switch: ['22', 2], torsion: ['22', 3], suspension: ['22', 3], propulsion: ['22', 3], rolling: ['22', 2], drilling: ['22', 3], flight_exp28: ['22', 4], flight: ['22', 4], balloon: ['22', 3], trap: ['22', 3],
  // 23 glass and optics
  glass_vessels: ['23', 6], optical_apparatus: ['23', 6], optics: ['23', 5], optics_exp28: ['23', 5], projection: ['23', 3], light: ['23', 2], lighting: ['23', 2], lighting_exp28: ['23', 2], transparent: ['23', 4],
  // 24 writing and records
  writing_and_binding: ['24', 6], ancient_writing: ['24', 6], books_learning: ['24', 6], writing: ['24', 5], record: ['24', 3], recording: ['24', 2], drawing: ['24', 3], drawing_exp28: ['24', 3], copy: ['24', 2],
  // 25 printing, photography, media
  printing_processes: ['25', 6], photography_technology: ['25', 6], photography: ['25', 5], photography_exp28: ['25', 5], printing: ['25', 5], printing_exp28: ['25', 5], presses_exp28: ['25', 4], image: ['25', 3], animation_ancestor: ['25', 4], animation: ['25', 3], recorded_sound_exp28: ['25', 4],
  // 26 measurement and timekeeping
  timekeeping_devices: ['26', 6], weights_measures_ancient: ['26', 6], timekeeping: ['26', 5], timekeeping_exp28: ['26', 5], weights_measures_exp28: ['26', 5], measurement: ['26', 4], scale: ['26', 4], weighing: ['26', 5], standard: ['26', 2], time: ['26', 1], precision: ['26', 3], levelling: ['26', 3], angle: ['26', 3],
  // 27 astronomy, surveying, navigation
  navigation_instruments: ['27', 6], ancient_navigation: ['27', 6], observational_astronomy: ['27', 6], astronomy: ['27', 5], astronomy_exp28: ['27', 5], navigation: ['27', 5], navigation_exp28: ['27', 5], surveying: ['27', 5], surveying_exp28: ['27', 5], cartography: ['27', 4], sky: ['27', 3], meteorology: ['27', 4], meteorology_exp28: ['27', 4], weather: ['27', 3], rain: ['27', 2], seismology: ['27', 4], seismology_exp28: ['27', 4],
  // 28 medicine
  medical_instruments: ['28', 6], medical_practice: ['28', 6], medicine: ['28', 5], medicine_exp28: ['28', 5], surgery: ['28', 5], obstetrics: ['28', 5], health: ['28', 3], body: ['28', 3], safety: ['28', 1],
  // 29 chemistry
  chemistry_instruments: ['29', 6], chemistry: ['29', 5], chemistry_exp28: ['29', 5], distillation: ['29', 5], distillation_exp28: ['29', 5], alchemy: ['29', 5], rubber: ['29', 3], materials_exp28: ['29', 3], materials: ['29', 2],
  // 30 mathematics and models
  ancient_mathematics: ['30', 6], mathematics: ['30', 5], calculation: ['30', 4], calculation_exp28: ['30', 4], calculating: ['30', 4], calculating_exp28: ['30', 4], number: ['30', 4], physics: ['30', 3], model: ['30', 2], computing_ancestor: ['30', 3], programming_ancestor: ['30', 3], abstraction: ['30', 1],
  // 31 energy, steam, power
  steam_engineering: ['31', 6], water_machinery: ['31', 6], steam: ['31', 5], steam_exp28: ['31', 5], energy: ['31', 2], power: ['31', 4], pressure: ['31', 3], factory: ['31', 2], industrial_revolution: ['31', 3], wind: ['31', 3], intermittent: ['31', 2], continuous: ['31', 2],
  // 32 electrical
  electrical_machines: ['32', 6], semiconductor_devices: ['32', 6], electric: ['32', 5], electricity: ['32', 5], electrical_exp28: ['32', 5], electrostatics: ['32', 5], electrostatics_exp28: ['32', 5], electrical_instruments_exp28: ['32', 5], battery: ['32', 5], electronics: ['32', 5], electronics_exp28: ['32', 5], amplifier: ['32', 4],
  // 33 communications
  wired_communications: ['33', 6], radio_technologies: ['33', 6], signal: ['33', 4], signalling_exp28: ['33', 5], network: ['33', 3], sound: ['33', 2],
  // 34 computing hardware
  computing_infrastructure: ['34', 6], computing: ['34', 2],
  // 35 software
  software_and_interfaces: ['35', 6], concept: ['35', 1], instruction: ['35', 3], persistence: ['35', 1],
  // 36 techniques
  technique: ['36', 3], processing: ['36', 4], method: ['36', 2], craft: ['36', 2], work: ['36', 1],
  // 37 knowledge
  knowledge: ['37', 3], cognition: ['37', 5], symbol: ['37', 3], language: ['37', 4], learning: ['37', 4], information: ['37', 3], place: ['37', 4], prediction: ['37', 3], collective: ['37', 3], meaning: ['37', 3], narrative: ['37', 2], expression: ['37', 2], inheritance: ['37', 2], design: ['37', 2],
  // 38 society, culture, ritual, music
  ritual_social_artifacts: ['38', 6], music_and_performing: ['38', 6], music: ['38', 6], music_exp28: ['38', 6], music_instruments_exp28: ['38', 6], wind_instrument: ['38', 5], free_reed: ['38', 5], organ: ['38', 4], bells: ['38', 5], pitch: ['38', 4], instrument: ['38', 3], toy: ['38', 3],
  social: ['38', 4], society: ['38', 4], culture: ['38', 4], community: ['38', 4], group: ['38', 3], cultural: ['38', 3], acoustics: ['38', 3], acoustics_exp28: ['38', 3], subsistence: ['38', 1], fishing: ['38', 1], aquatic: ['38', 1],
  // 39 economy, law, governance
  ancient_governance: ['39', 6], ancient_law: ['39', 6], trade_networks_ancient: ['39', 6], money_ledgers: ['39', 6], economy: ['39', 5], exchange: ['39', 4], institution: ['39', 4], surplus: ['39', 1], stock: ['39', 2], land: ['39', 2], cost: ['39', 2], industry: ['39', 1],
  // 40 games and simulation
  simulation: ['40', 6], platform: ['40', 1], toy_game: ['40', 3], open: ['40', 1], persistent: ['40', 2], illusion: ['40', 2], virtual_world: ['40', 6],
};

/** Name keywords (matched against the tokens of the id and display name; a token matches when it starts with the keyword). */
export const NAME_FAMILY: Record<FamilyId, string[]> = {
  '01': ['stone', 'basalt', 'quartz', 'granite', 'shale', 'slate', 'pebble', 'sand', 'sediment', 'silica', 'flint', 'chert', 'obsidian', 'clay', 'ochre', 'pigment', 'chalk', 'mineral', 'rock', 'gravel', 'soil', 'lime', 'tar', 'resin', 'pumice', 'calcium', 'earth', 'nodule', 'ore', 'salt'],
  '02': ['flake', 'microblade', 'engraver', 'handaxe', 'scraper', 'burin', 'microlith', 'knapp', 'blade', 'spearhead', 'arrowhead', 'projectile', 'adze', 'chisel', 'lithic', 'groover', 'point'],
  '03': ['bone', 'necklace', 'pendant', 'antler', 'ivory', 'shell', 'tooth', 'teeth', 'horn', 'marrow', 'awl', 'needle', 'fishhook', 'tusk', 'sinew'],
  '04': ['wood', 'broom', 'timber', 'branch', 'log', 'plank', 'beam', 'handle', 'shaft', 'peg', 'stick', 'pole', 'bark', 'digging', 'club'],
  '05': ['fiber', 'fibre', 'bundle', 'cord', 'rope', 'twine', 'lashing', 'net', 'basket', 'reed', 'thread', 'string', 'weave'],
  '06': ['textile', 'tapestry', 'shuttle', 'weaving', 'linen', 'wool', 'cloth', 'fabric', 'loom', 'sewing', 'stitch', 'garment', 'spindle', 'felt', 'cotton', 'silk', 'dye'],
  '07': ['leather', 'hide', 'fur', 'skin', 'pelt', 'parchment', 'tanning', 'vellum'],
  '08': ['seed', 'grain', 'crop', 'plant', 'field', 'harvest', 'orchard', 'cultivat', 'plough', 'plow', 'sickle', 'hoe', 'farm', 'wheat', 'barley', 'rice', 'maize', 'herb', 'tuber', 'flax', 'agricult', 'terrace'],
  '09': ['food', 'bread', 'fruit', 'meat', 'cook', 'spit', 'pestle', 'ferment', 'dried', 'drying', 'honey', 'oven', 'quern', 'mill', 'baking', 'beer', 'wine', 'cheese', 'butter', 'granary', 'storehouse', 'larder', 'kitchen', 'stew', 'soup'],
  '10': ['pottery', 'ceramic', 'vessel', 'pot', 'bowl', 'jar', 'kiln', 'amphora', 'cup', 'jug', 'urn', 'lid', 'crucible'],
  '11': ['brick', 'adobe', 'rammed', 'mudbrick', 'cob', 'tile', 'terracotta', 'mortar', 'plaster'],
  '12': ['ashlar', 'megalith', 'masonry', 'lintel', 'column', 'arch', 'vault', 'wall', 'foundation', 'quarry', 'obelisk', 'monument', 'palisade', 'fortif', 'castle', 'pyramid', 'temple', 'tower'],
  '13': ['hut', 'roof', 'fence', 'ladder', 'wattle', 'daub', 'frame', 'joinery', 'house', 'cabin', 'thatch', 'shelter', 'lodge'],
  '14': ['city', 'town', 'settlement', 'village', 'market', 'street', 'gate', 'civic', 'palace', 'district', 'harbor', 'harbour', 'plaza', 'forum', 'housing'],
  '15': ['well', 'canal', 'channel', 'drain', 'cistern', 'reservoir', 'aqueduct', 'irrigat', 'sewer', 'sanit', 'toilet', 'water', 'puquio', 'dam', 'weir', 'ditch', 'fountain', 'pump'],
  '16': ['boat', 'canoe', 'diving', 'ship', 'sail', 'hull', 'mast', 'raft', 'dugout', 'galley', 'rudder', 'anchor', 'oar', 'maritime', 'keel', 'vessel_hull'],
  '17': ['road', 'bridge', 'cart', 'wheel', 'axle', 'rail', 'wagon', 'chariot', 'harness', 'carriage', 'track', 'sled', 'path', 'ford'],
  '18': ['animal', 'livestock', 'herd', 'domestic', 'cattle', 'sheep', 'goat', 'horse', 'dog', 'pig', 'ox', 'oxen', 'camel', 'donkey', 'bison', 'aurochs', 'deer', 'reindeer', 'bird', 'fish', 'turtle', 'whale', 'hyena', 'hedgehog', 'pastoral', 'beast'],
  '19': ['fire', 'wildfire', 'campfire', 'hearth', 'furnace', 'combust', 'heat', 'lamp', 'ember', 'charcoal', 'smok', 'flame', 'torch', 'kindl', 'spark', 'ash'],
  '20': ['ore', 'smelt', 'bloom', 'ingot', 'copper', 'bronze', 'iron', 'metallurg', 'mining', 'mine', 'forge', 'forging', 'casting', 'steel', 'tin', 'alloy', 'gold', 'silver', 'lead', 'brass', 'anvil'],
  '21': ['axe', 'knife', 'spear', 'mattock', 'flail', 'javelin', 'spike', 'tripwire', 'shovel', 'rake', 'harpoon', 'spokeshave', 'bolas', 'snare', 'armour', 'armor', 'sword', 'dagger', 'fitting', 'fastener', 'nail', 'hammer', 'saw', 'pick', 'horseshoe', 'tool', 'weapon', 'shield', 'helmet', 'lock', 'key', 'hook', 'bow', 'arrow', 'sling'],
  '22': ['mechanism', 'pulley', 'lever', 'crane', 'gear', 'cam', 'flywheel', 'screw', 'winch', 'windlass', 'ratchet', 'linkage', 'treadle', 'crank', 'spring', 'bearing', 'piston', 'clutch', 'machine'],
  '23': ['glass', 'lens', 'mirror', 'prism', 'magnif', 'optic', 'spectacle', 'telescope', 'microscope', 'lantern', 'kaleidoscope'],
  '24': ['writing', 'tallies', 'tablet', 'manuscript', 'paper', 'book', 'ledger', 'inscription', 'quipu', 'papyrus', 'scroll', 'ink', 'codex', 'archive', 'script', 'alphabet', 'binding', 'library', 'record'],
  '25': ['print', 'photograph', 'camera', 'projector', 'film', 'plate', 'media', 'press', 'typeset', 'engraving', 'lithograph', 'phonograph', 'broadcast', 'cinema', 'daguerre'],
  '26': ['scale', 'weight', 'clock', 'sundial', 'gauge', 'balance', 'timekeep', 'calendar', 'hourglass', 'measur', 'ruler', 'standard', 'caliper', 'thermometer', 'barometer', 'meter'],
  '27': ['gnomon', 'astrolabe', 'compass', 'survey', 'astronom', 'navigat', 'sextant', 'quadrant', 'star', 'planet', 'telescope_astro', 'map', 'chart', 'theodolite', 'level', 'orrery', 'lighthouse', 'weather', 'meteor'],
  '28': ['medic', 'surg', 'stethoscope', 'forceps', 'probe', 'anatom', 'clinic', 'scalpel', 'syringe', 'vaccin', 'healing', 'bandage', 'hospital', 'obstet', 'dentist', 'splint', 'pharma', 'antisep'],
  '29': ['chemi', 'laborator', 'retort', 'flask', 'distill', 'reagent', 'acid', 'alchem', 'crucible_lab', 'reaction', 'alkali', 'soap', 'dye_chem', 'rubber', 'synthes', 'polymer', 'plastic'],
  '30': ['mathemat', 'geometr', 'number', 'calcul', 'abacus', 'physics', 'model', 'theorem', 'algebra', 'logarithm', 'slide_rule', 'proof', 'statistic', 'probab', 'engine_analytic', 'difference_engine'],
  '31': ['steam', 'turbine', 'boiler', 'engine', 'generator_steam', 'power', 'windmill', 'watermill', 'energy', 'combustion_engine', 'locomotive', 'pressure', 'reactor', 'motorised'],
  '32': ['electr', 'coil', 'battery', 'motor', 'generator', 'circuit', 'resistor', 'wafer', 'transistor', 'capacitor', 'diode', 'dynamo', 'voltaic', 'magnet', 'semiconductor', 'conductor', 'insulator', 'transformer', 'relay'],
  '33': ['telegraph', 'radar', 'antenna', 'radio', 'signal', 'transmit', 'receiver', 'telephone', 'wireless', 'semaphore', 'cable', 'wire_comm', 'television', 'satellite', 'modem', 'fiber_optic'],
  '34': ['computer', 'smartphone', 'chip', 'processor', 'hardware', 'memory', 'storage_device', 'server', 'motherboard', 'microprocessor', 'cpu', 'gpu', 'disk', 'keyboard', 'display', 'network_hardware', 'router'],
  '35': ['software', 'interface', 'protocol', 'algorithm', 'digital', 'operating', 'command', 'program', 'code', 'compiler', 'database', 'web', 'internet', 'motion', 'data', 'browser', 'api', 'agent', 'routine', 'animation_loop', 'relational'],
  '36': ['technique', 'process', 'prepar', 'shaping', 'joining', 'polish', 'grinding', 'cutting', 'drying', 'smoking', 'heating', 'hafting', 'knapping', 'digging', 'fermenting', 'digging', 'carving', 'scraping', 'tanning', 'forging', 'smelting', 'sawing', 'drilling'],
  '37': ['knowledge', 'biology', 'adaptation', 'cognit', 'planning', 'observation', 'memory', 'learning', 'reasoning', 'landscape', 'symbolic', 'idea', 'theory', 'thought', 'language', 'curiosity', 'experiment', 'method', 'science', 'education', 'transmission', 'communication', 'area', 'context'],
  '38': ['ritual', 'bullroarer', 'music', 'instrument', 'perform', 'cooperation', 'gather', 'culture', 'society', 'festival', 'dance', 'song', 'drum', 'flute', 'art', 'cave_art', 'burial', 'ceremony', 'religion', 'story', 'play'],
  '39': ['trade', 'currency', 'money', 'tax', 'contract', 'council', 'govern', 'law', 'bank', 'market_econ', 'account', 'bookkeep', 'ledger_econ', 'econom', 'caravan', 'surplus', 'credit', 'tribute', 'treasury', 'exchange'],
  '40': ['game', 'dice', 'simulat', 'virtual', 'interactive', 'sandbox', 'open_world', 'multiplayer', 'console', 'arcade', 'quest', 'avatar'],
};

/** Category weights: a category narrows the field but never overrides a specific tag. */
export const CAT_FAMILY: Record<string, [FamilyId, number]> = {
  technique: ['36', 7], knowledge: ['37', 5], culture: ['38', 4], society: ['38', 4], economy: ['39', 4], energy: ['31', 1], media: ['25', 2],
  computing: ['34', 2], biology: ['18', 2], material: ['01', 1],
};

/** When nothing scored at all. */
export const DEFAULT_BY_CAT: Record<string, FamilyId> = {
  material: '01', technology: '21', engineering: '22', science: '30', computing: '34', knowledge: '37', biology: '18', technique: '36', culture: '38', media: '25', society: '38', energy: '31', economy: '39',
};

/** Equal scores go to the family listed first: the more specific, physical families before the abstract ones. */
export const TIE_ORDER: FamilyId[] = [
  '02', '03', '07', '06', '05', '10', '11', '12', '13', '04', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35', '30', '14', '09', '08', '01',
  '36', '37', '38', '39', '40',
];

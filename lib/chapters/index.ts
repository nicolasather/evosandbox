import type { EraId } from '../types';

/* WHERE A GAME BEGINS (owner, 29/12/2026). The first chapter is the game as it always was. The others begin later: with a bag of things
   that people have by then, all ages before them open, the scale where the world stands in that year, and a save of their own. Nothing is
   taken from another chapter, and changing chapters never touches a save. Only finds from after the start move the scale of a later
   chapter, all by about the same step (lib/kardashev/chapter.ts), and old things come out of a storehouse when they are needed (./storehouse.ts).
   Everything can still be reached: the four raw materials are in every bag (lib/chapters/__tests__). */

export type ChapterId = 'stone' | 'now' | 'planet' | 'star';
export interface Chapter {
  id: ChapterId; name: string; when: string; line: string;
  /** the scale and the year it begins with */ k: number; year: number;
  /** the age one stands in at the start; the one after it is open too */ era: EraId;
  bag: readonly string[];
}

export const CHAPTERS: readonly Chapter[] = [
  { id: 'stone', name: 'The first stone', when: '3.3 million years ago', line: 'Start with almost nothing. The long way, from the beginning.', k: 0, year: -3300000, era: 'origins', bag: [] },
  { id: 'now', name: 'Today', when: '2026', line: 'Start with what we have now, and find out what comes next.', k: 0.73, year: 2026, era: 'minds', bag: [
    'smartphone', 'large_language_model', 'c_humanoid_robot', 'c_robot_chef', 'c_swarm_robot', 'warehouse_robot', 'quantum_computer', 'c_smart_glasses', 'smart_lock', 'robotics_operating_system',
    'vertical_farm', 'c_vertical_aquaponics_farm', 'floating_wind_turbine', 'small_modular_reactor', 'c_atmospheric_water_generator', 'dna_data_storage', 'one_health_surveillance', 'public_health_emergency', 'paris_agreement',
    'dragon_spacecraft', 'c_space_greenhouse', 'mars_rover', 'dart_mission', 'c_delivery_drone_swarm', 'c_metaverse_city', 'elevator', 'rope', 'c_wire', 'c_sulfur'] },
  { id: 'planet', name: 'One planet', when: '2371', line: 'Type I. The Earth is one house. Go and live in the sky.', k: 1, year: 2370, era: 'habitats', bag: [
    'kd_world_assembly', 'kd_garden_continent', 'c_sun', 'calendar', 'wheel', 'space_station', 'c_song', 'c_soil', 'c_mirror', 'c_dawn', 'city', 'c_cylinder', 'c_river', 'c_water', 'c_asteroid', 'c_cave', 'c_mercury',
    'c_robot', 'c_ship', 'c_seed', 'space_fountain', 'comet_resource_station', 'solar_system_wide_transport_network', 'jovian_radiation_shielded_habitat', 'saturn_ring_research_station', 'c_energy', 'c_titanium', 'medicine', 'law'] },
  { id: 'star', name: 'One star', when: '5118', line: 'Type II. The whole Sun is at work. The other stars are waiting.', k: 2, year: 5117, era: 'neighbours', bag: [
    'c_sun', 'c_star', 'dyson_sphere', 'kardashev_type_ii_civilization', 'kd_suns_warm_coat', 'kd_supernova_watch', 'dyson_swarm', 'kardashev_scale', 'calendar', 'c_song', 'red_dwarf', 'campfire', 'kd_light_delay', 'c_post_office', 'c_robot', 'c_seed', 'c_ship', 'boat', 'city', 'c_bread',
    'c_energy', 'c_light', 'c_mirror', 'c_titanium', 'c_carbon', 'c_horizon', 'c_sodium', 'c_tungsten', 'es_321161', 'b0_quartz', 'law', 'treaty'] },
];
export const CHAPTER_KEY = 'evo.chapter';
const chapterOf = (id: string | null | undefined): Chapter => CHAPTERS.find(c => c.id === id) ?? CHAPTERS[0];

let now: Chapter | null = null;
/** The chapter being played. Read once: a change of chapter loads the page again. */
export function currentChapter(): Chapter {
  if (typeof window === 'undefined') return CHAPTERS[0];
  if (!now) { try { now = chapterOf(window.localStorage.getItem(CHAPTER_KEY)); } catch { now = CHAPTERS[0]; } }
  return now;
}
/** for tests: read it again */
export const forgetChapter = (): void => { now = null; };
/** The place where this chapter keeps something. The first chapter keeps the old names, so every old save stays where it is. */
export const inChapter = (key: string, chapter: Chapter = currentChapter()): string => (chapter.id === 'stone' ? key : `${key}@${chapter.id}`);
/** Remember the chapter for the next load. The caller saves first and loads the page again. */
export function chooseChapter(id: ChapterId): boolean {
  try { if (id === 'stone') window.localStorage.removeItem(CHAPTER_KEY); else window.localStorage.setItem(CHAPTER_KEY, id); return true; } catch { return false; }
}

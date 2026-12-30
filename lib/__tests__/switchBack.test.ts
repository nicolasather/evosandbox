import { getVolume, setSoundEnabled, setVolume, soundEnabled } from '../craft/audio';
import { qualityPref, setQualityPref, toggleLowDetail } from '../perf';

/* A switch that is turned off and on again shows what it switches (owner, 30/12/2026). */
beforeEach(() => window.localStorage.clear());

test('sound that was drawn down to nothing is heard again when it is switched on', () => {
  setVolume(0.4); setVolume(0); setSoundEnabled(false); expect(soundEnabled()).toBe(false);
  setSoundEnabled(true); expect(soundEnabled()).toBe(true); expect(getVolume()).toBe(0.4);
  window.localStorage.clear(); setVolume(0); setSoundEnabled(true); expect(getVolume()).toBeGreaterThan(0.3);
});
test('low detail gives back what was chosen before it', () => {
  setQualityPref('high'); toggleLowDetail(); expect(qualityPref()).toBe('low'); toggleLowDetail(); expect(qualityPref()).toBe('high');
  setQualityPref('auto'); toggleLowDetail(); toggleLowDetail(); expect(qualityPref()).not.toBe('low');
});

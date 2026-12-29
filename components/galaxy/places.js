/* What is not in the catalogue files: our own planets, the stars round the black hole in the middle, the arms, and the stages of the road to Type III. */
export const CENTRE = 26000, AU = 1.581251e-5, KM = 1 / 149597870.7; // light-years in an AU, AU in a kilometre
/* name, radius km, distance AU (moons: km), year in days, eccentricity, inclination, picture, colours, parent */
export const PLANETS = [
  { n: 'Mercury', r: 2439.7, a: .3871, P: 87.97, e: .206, i: 7, map: 'mercury' }, { n: 'Venus', r: 6051.8, a: .7233, P: 224.7, e: .007, i: 3.4, map: 'venus' },
  { n: 'Earth', r: 6371, a: 1, P: 365.26, e: .017, i: 0, tilt: 23.4, map: 'day', lights: 1 }, { n: 'Mars', r: 3389.5, a: 1.5237, P: 686.98, e: .093, i: 1.85, tilt: 25, map: 'mars' },
  { n: 'Ceres', r: 473, a: 2.767, P: 1682, e: .076, i: 10.6, c: [[.3, .28, .26], [.5, .47, .44]] }, { n: 'Jupiter', r: 69911, a: 5.2044, P: 4332.6, e: .049, i: 1.3, map: 'jupiter' },
  { n: 'Saturn', r: 58232, a: 9.5826, P: 10759, e: .057, i: 2.5, tilt: 26.7, map: 'saturn', ring: 1 }, { n: 'Uranus', r: 25362, a: 19.19, P: 30685, e: .046, i: .8, tilt: 97.8, map: 'uranus' },
  { n: 'Neptune', r: 24622, a: 30.07, P: 60189, e: .009, i: 1.8, tilt: 28.3, map: 'neptune' }, { n: 'Pluto', r: 1188.3, a: 39.48, P: 90560, e: .249, i: 17.1, c: [[.42, .33, .27], [.86, .78, .68]] },
  { n: 'Moon', r: 1737.4, a: 384400, P: 27.32, e: .055, i: 5, map: 'moon', of: 'Earth' }, { n: 'Io', r: 1821.6, a: 421700, P: 1.769, e: .004, i: 0, c: [[.62, .5, .2], [.93, .86, .5]], of: 'Jupiter' },
  { n: 'Europa', r: 1560.8, a: 671100, P: 3.551, e: .009, i: .5, c: [[.6, .5, .42], [.92, .88, .82]], of: 'Jupiter' }, { n: 'Ganymede', r: 2634.1, a: 1070400, P: 7.155, e: .001, i: .2, c: [[.33, .3, .27], [.62, .58, .53]], of: 'Jupiter' },
  { n: 'Callisto', r: 2410.3, a: 1882700, P: 16.69, e: .007, i: .2, c: [[.2, .18, .16], [.45, .41, .36]], of: 'Jupiter' }, { n: 'Enceladus', r: 252.1, a: 238000, P: 1.37, e: .005, i: 0, c: [[.8, .84, .88], [.97, .98, 1]], of: 'Saturn' },
  { n: 'Rhea', r: 763.8, a: 527100, P: 4.518, e: .001, i: .3, c: [[.5, .49, .47], [.8, .79, .77]], of: 'Saturn' }, { n: 'Titan', r: 2574.7, a: 1221900, P: 15.95, e: .029, i: .3, c: [[.62, .42, .16], [.78, .57, .26]], of: 'Saturn' },
  { n: 'Iapetus', r: 734.5, a: 3560800, P: 79.3, e: .028, i: 15, c: [[.12, .1, .08], [.8, .77, .72]], of: 'Saturn' }, { n: 'Titania', r: 788.4, a: 436300, P: 8.706, e: .001, i: .1, c: [[.42, .39, .37], [.66, .63, .6]], of: 'Uranus' },
  { n: 'Oberon', r: 761.4, a: 583500, P: 13.46, e: .001, i: .1, c: [[.36, .32, .3], [.58, .54, .52]], of: 'Uranus' }, { n: 'Triton', r: 1353.4, a: 354800, P: -5.877, e: 0, i: 157, c: [[.6, .52, .5], [.88, .84, .82]], of: 'Neptune' }, { n: 'Charon', r: 606, a: 19600, P: 6.387, e: 0, i: 0, c: [[.36, .33, .31], [.6, .56, .53]], of: 'Pluto' },
];
/* Stars that fall round Sagittarius A*: half the long axis in AU, eccentricity, years (Gillessen et al. 2017, rounded). Which way the orbits lean is simplified. */
export const S_STARS = [['S2', 1026, .884, 16.05], ['S55', 882, .721, 12.8], ['S38', 1158, .82, 19.2], ['S13', 2160, .425, 49], ['S14', 2341, .976, 55.3], ['S12', 2443, .888, 58.9], ['S4', 2920, .39, 77], ['S8', 3310, .803, 92.9], ['S1', 4866, .556, 166]];
export const ARMS = [{ name: 'Perseus Arm', p: [-9600, 0, 10900] }, { name: 'Sagittarius Arm', p: [-9200, 0, -8400] }, { name: 'Scutum-Centaurus Arm', p: [19500, 0, -25500] }, { name: 'Outer Arm', p: [-23500, 0, 9600] }, { name: 'Central bar', p: [4700, 0, -16200] }];
export const QUICK = ['The Sun', 'Earth', 'Rigil Kentaurus', 'TRAPPIST-1', 'Betelgeuse', 'Pleiades', 'Orion Nebula', 'Ring Nebula', 'Vela Pulsar', 'Cygnus X-1', 'Omega Centauri', 'Sagittarius A*'];
/* The road from 2 to 3. */
export const STAGES = [
  [2, 'One star', 'Countless six-sided mirrors stand round the Sun, where Mercury used to be, each on its own path. A solid shell would not hold; a swarm does. From outside only a dark red glow is left, and gaps let light through to the planets.'],
  [2.06, 'The nearest stars', 'Machines that build machines reach the first neighbours, and gather the same swarm round them, mirror by mirror.'],
  [2.3, 'A thousand stars', 'The settled stars lie as far apart as a human life is long, for a message at the speed of light.'],
  [2.55, 'The first clusters', 'The border has passed the Hyades and reaches the Pleiades. Hundreds of thousands of stars have gone out for the eye.'],
  [2.72, 'Clouds, pulsars and black holes', 'Gas is taken from the Orion Nebula, spin from pulsars, and the first stations stand round black holes.'],
  [2.84, 'An arm of the galaxy', 'From outside one can see it now: a dark red patch in the Orion Spur, wider every thousand years.'],
  [2.94, 'The heart', 'The border reaches the middle. Stations are built round Sagittarius A*, the largest power plant that there can be here.'],
  [3, 'The galaxy', 'People have reached every part of it. The galaxy still shines, but mostly as heat.'],
];

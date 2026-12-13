// SUNPOST — data tables: six waters, eighteen species, gear, modes, quests.
// One job: numbers and names. No drawing, no state, no DOM.

// The split-level cutaway is the whole look: sky and shore above the surface
// line, a see-through underwater cross-section below it, so the player reads
// fish approaching the lure instead of staring at a bobber. Every water gets
// its own postcard palette so a screenshot names the spot in two seconds.
export const W = 1280;
export const H = 800;
export const SURFACE_Y = 318; // where sky ends and the cutaway begins

export const TIMES = [
  { id: 'dawn', label: 'Dawn', hour: 6, sun: 0.16, tint: '#ffd9a0', dark: 0 },
  { id: 'noon', label: 'Noon', hour: 12, sun: 0.5, tint: '#ffffff', dark: 0 },
  { id: 'dusk', label: 'Dusk', hour: 18, sun: 0.86, tint: '#ffb37a', dark: 0.12 },
  { id: 'night', label: 'Night', hour: 21, sun: 0.78, tint: '#8fb7ff', dark: 0.55 },
];
export const timeOfHour = (hour) =>
  hour < 9 ? TIMES[0] : hour < 16 ? TIMES[1] : hour < 20 ? TIMES[2] : TIMES[3];

// depth bands a cast can land in, by how far the lure flies
export const DEPTHS = [
  { id: 'shallows', label: 'Shallows', min: 0, max: 0.38 },
  { id: 'midwater', label: 'Midwater', min: 0.38, max: 0.72 },
  { id: 'deep', label: 'The Deep', min: 0.72, max: 1.01 },
];
export const depthOf = (frac) => DEPTHS.find((d) => frac >= d.min && frac < d.max) || DEPTHS[2];

// Each water: palette, scenery kind, which species live there, its legend,
// and the hours/depth the legend demands. `calm` scales bite speed,
// `snag` is the chance a waiting lure fouls on weed or rock.
export const SPOTS = [
  {
    id: 'dawn-lake', name: 'Dawn Lake', kind: 'lake',
    blurb: 'Mist, reeds and slow golden fish. The gentle first water.',
    sky: ['#ffe3b3', '#ffb98a'], hill: '#7fae7a', hill2: '#5d8f66',
    water: ['#7fd4c1', '#2e7f86'], bed: '#c9b078', accent: '#ff8c5a',
    calm: 1.15, snag: 0.02, legendHour: 'dawn', legendDepth: 'midwater',
  },
  {
    id: 'mangrove', name: 'Mangrove Maze', kind: 'mangrove',
    blurb: 'Roots like fingers. Snappers hide where the shade is thickest.',
    sky: ['#d8f3c8', '#8fd0a0'], hill: '#3e7d4e', hill2: '#2c5f3c',
    water: ['#5fb98a', '#1f5c4a'], bed: '#8a6b48', accent: '#ffd166',
    calm: 0.95, snag: 0.1, legendHour: 'dusk', legendDepth: 'shallows',
  },
  {
    id: 'reef', name: 'Coral Reef', kind: 'reef',
    blurb: 'Turquoise glass over coral gardens. Bright fish, bright fights.',
    sky: ['#bdefff', '#6fd3f2'], hill: '#3aa6a0', hill2: '#2b7f83',
    water: ['#4fd8e8', '#1273a8'], bed: '#f2d492', accent: '#ff5d8f',
    calm: 1.0, snag: 0.06, legendHour: 'noon', legendDepth: 'deep',
  },
  {
    id: 'rapids', name: 'River Rapids', kind: 'rapids',
    blurb: 'White water and strong shoulders. Trout read the current for you.',
    sky: ['#d6ecff', '#9cc8f5'], hill: '#6b8f71', hill2: '#4c6b57',
    water: ['#6fc3e7', '#2a6ea8'], bed: '#9a938a', accent: '#ff7847',
    calm: 0.8, snag: 0.08, legendHour: 'dawn', legendDepth: 'shallows',
  },
  {
    id: 'pier', name: 'Night Pier', kind: 'pier',
    blurb: 'Lanterns, planks and things that only rise after dark.',
    sky: ['#2b3a6b', '#57619e'], hill: '#232c52', hill2: '#1a2142',
    water: ['#2e5f8a', '#12294d'], bed: '#4a4460', accent: '#ffd166',
    calm: 0.9, snag: 0.03, legendHour: 'night', legendDepth: 'deep',
  },
  {
    id: 'storm', name: 'Storm Coast', kind: 'storm',
    blurb: 'Grey swell, white caps, and the biggest shoulders on the coast.',
    sky: ['#cfd8e3', '#8fa3b8'], hill: '#5b6b7a', hill2: '#42525f',
    water: ['#5e93ad', '#24465e'], bed: '#7d7a6e', accent: '#ffe45e',
    calm: 0.7, snag: 0.05, legendHour: 'dusk', legendDepth: 'deep',
  },
];
export const spotById = (id) => SPOTS.find((s) => s.id === id) || SPOTS[0];

// Eighteen species: two residents and one legend per water. `fight` is how
// hard it pulls, `style` is how it fights (steady, dasher, diver, jumper),
// `times`/`depth` say when and where it feeds — spots and hours must matter,
// so a noon shallows cast and a night deep cast draw from different pools.
export const SPECIES = [
  // Dawn Lake
  { id: 'sunperch', name: 'Sun Perch', spot: 'dawn-lake', rarity: 1, kg: [0.2, 0.9], value: 9, fight: 0.25, style: 'steady', times: ['dawn', 'noon'], depth: 'shallows', colors: ['#f2a541', '#ffe3b3', '#d96f32'], pattern: 'stripes', size: 0.8, blurb: 'Wears the sunrise. Tastes like butter and patience.' },
  { id: 'mistcarp', name: 'Mist Carp', spot: 'dawn-lake', rarity: 2, kg: [1.2, 4.5], value: 16, fight: 0.45, style: 'diver', times: ['dawn', 'dusk'], depth: 'midwater', colors: ['#8fb8a8', '#e8f2e4', '#5d8f7a'], pattern: 'scales', size: 1.15, blurb: 'Slow, heavy, and always facing the mist.' },
  { id: 'golden-warden', name: 'The Golden Warden', spot: 'dawn-lake', rarity: 5, legend: true, kg: [6, 11], value: 220, fight: 0.85, style: 'jumper', times: ['dawn'], depth: 'midwater', colors: ['#ffcf3f', '#fff3c4', '#ff8c42'], pattern: 'crown', size: 1.7, blurb: 'Legend of Dawn Lake. Only the first light wakes it.' },
  // Mangrove Maze
  { id: 'root-snapper', name: 'Root Snapper', spot: 'mangrove', rarity: 1, kg: [0.4, 1.6], value: 12, fight: 0.4, style: 'dasher', times: ['noon', 'dusk'], depth: 'shallows', colors: ['#c65d3b', '#f2c49b', '#8f3b22'], pattern: 'stripes', size: 0.95, blurb: 'Lives between the roots and bites like a door closing.' },
  { id: 'jade-catfish', name: 'Jade Catfish', spot: 'mangrove', rarity: 3, kg: [2, 7], value: 26, fight: 0.6, style: 'diver', times: ['dusk', 'night'], depth: 'deep', colors: ['#2e8f6e', '#bfe8d2', '#1c5c46'], pattern: 'whiskers', size: 1.35, blurb: 'Whiskers first, questions later.' },
  { id: 'mangrove-king', name: 'The Mangrove King', spot: 'mangrove', rarity: 5, legend: true, kg: [8, 15], value: 260, fight: 0.9, style: 'dasher', times: ['dusk'], depth: 'shallows', colors: ['#7a4fa3', '#e6d4ff', '#4c2a6e'], pattern: 'crown', size: 1.85, blurb: 'Legend of the Maze. Purple as the last light through leaves.' },
  // Coral Reef
  { id: 'parrotfish', name: 'Parrotfish', spot: 'reef', rarity: 1, kg: [0.3, 1.1], value: 14, fight: 0.35, style: 'steady', times: ['noon', 'dawn'], depth: 'shallows', colors: ['#2ec4b6', '#c8fff4', '#ff5d8f'], pattern: 'spots', size: 0.9, blurb: 'Eats coral, poops beaches. A public service.' },
  { id: 'trevally', name: 'Golden Trevally', spot: 'reef', rarity: 3, kg: [2.5, 8], value: 26, fight: 0.7, style: 'dasher', times: ['noon', 'dusk'], depth: 'midwater', colors: ['#f7b731', '#fff0c2', '#38618c'], pattern: 'stripes', size: 1.4, blurb: 'A gold coin with a grudge and a tail.' },
  { id: 'reef-emperor', name: 'The Reef Emperor', spot: 'reef', rarity: 5, legend: true, kg: [10, 18], value: 340, fight: 0.95, style: 'jumper', times: ['noon'], depth: 'deep', colors: ['#ff5d8f', '#ffd6e7', '#7b2d8b'], pattern: 'crown', size: 2.0, blurb: 'Legend of the Reef. The coral bows when it passes.' },
  // River Rapids
  { id: 'rainbow-trout', name: 'Rainbow Trout', spot: 'rapids', rarity: 1, kg: [0.3, 1.4], value: 13, fight: 0.45, style: 'jumper', times: ['dawn', 'noon'], depth: 'shallows', colors: ['#7fb069', '#ffe8ec', '#e4572e'], pattern: 'spots', size: 0.95, blurb: 'A rainbow that learned to swim upstream.' },
  { id: 'stone-sturgeon', name: 'Stone Sturgeon', spot: 'rapids', rarity: 3, kg: [3, 9], value: 30, fight: 0.65, style: 'steady', times: ['dusk', 'night'], depth: 'deep', colors: ['#6b7f8c', '#d8e2e8', '#3d4c57'], pattern: 'armor', size: 1.5, blurb: 'Older than the riverbed. Heavier than it looks.' },
  { id: 'whitewater-ghost', name: 'The Whitewater Ghost', spot: 'rapids', rarity: 5, legend: true, kg: [7, 13], value: 300, fight: 0.92, style: 'jumper', times: ['dawn'], depth: 'shallows', colors: ['#eef6ff', '#ffffff', '#7fb8e8'], pattern: 'crown', size: 1.8, blurb: 'Legend of the Rapids. Half foam, half fish, all trouble.' },
  // Night Pier
  { id: 'lantern-mullet', name: 'Lantern Mullet', spot: 'pier', rarity: 1, kg: [0.2, 0.8], value: 11, fight: 0.3, style: 'steady', times: ['night', 'dusk'], depth: 'shallows', colors: ['#ffd166', '#fff6d8', '#e08e45'], pattern: 'glow', size: 0.8, blurb: 'Glows faintly where the pier lamps touch the water.' },
  { id: 'ink-squidfish', name: 'Ink Squidfish', spot: 'pier', rarity: 3, kg: [1.5, 5], value: 28, fight: 0.6, style: 'dasher', times: ['night'], depth: 'midwater', colors: ['#3b2d5c', '#b8a8e8', '#14102a'], pattern: 'spots', size: 1.3, blurb: 'Leaves a signature in ink when it escapes.' },
  { id: 'moon-eel', name: 'The Moon Eel', spot: 'pier', rarity: 5, legend: true, kg: [9, 16], value: 380, fight: 0.96, style: 'diver', times: ['night'], depth: 'deep', colors: ['#a8d8ff', '#ffffff', '#ffd166'], pattern: 'glow', size: 2.1, blurb: 'Legend of the Night Pier. A ribbon of moonlight with teeth.' },
  // Storm Coast
  { id: 'gale-mackerel', name: 'Gale Mackerel', spot: 'storm', rarity: 1, kg: [0.4, 1.8], value: 15, fight: 0.5, style: 'dasher', times: ['noon', 'dusk'], depth: 'midwater', colors: ['#4a7fa5', '#dceef8', '#24465e'], pattern: 'stripes', size: 1.0, blurb: 'Fast as the weather that named it.' },
  { id: 'breaker-cod', name: 'Breaker Cod', spot: 'storm', rarity: 3, kg: [3.5, 10], value: 36, fight: 0.72, style: 'steady', times: ['dawn', 'dusk'], depth: 'deep', colors: ['#7a6a53', '#e8dcc4', '#4c4033'], pattern: 'scales', size: 1.55, blurb: 'Built like the waves it rides in on.' },
  { id: 'storm-serpent', name: 'The Storm Serpent', spot: 'storm', rarity: 5, legend: true, kg: [12, 22], value: 450, fight: 1.0, style: 'diver', times: ['dusk'], depth: 'deep', colors: ['#2d6a4f', '#d8f3dc', '#ffe45e'], pattern: 'crown', size: 2.25, blurb: 'Legend of the Storm Coast. The swell stands up to look at it.' },
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export const RARITY_LABEL = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'LEGEND'];

// Gear changes the cast and the fight, it is not a score skin: rods throw
// farther and truer, reels win line faster, lines hold more tension before
// snapping, lures wake rarer fish and make bites come sooner.
export const GEAR = {
  rod: [
    { name: 'Bamboo Rod', price: 0, power: 1.0, note: 'Grandma\'s. Honest.' },
    { name: 'Fiberglass Rod', price: 60, power: 1.18, note: '+18% cast reach' },
    { name: 'Carbon Rod', price: 160, power: 1.36, note: '+36% cast reach' },
    { name: 'Sunpost Rod', price: 380, power: 1.55, note: '+55% cast reach, feather-true' },
  ],
  reel: [
    { name: 'Wooden Reel', price: 0, speed: 1.0, note: 'Creaks in B-flat.' },
    { name: 'Brass Reel', price: 55, speed: 1.25, note: '+25% line won per reel' },
    { name: 'Clockwork Reel', price: 150, speed: 1.5, note: '+50% line won per reel' },
    { name: 'Tide Reel', price: 340, speed: 1.8, note: '+80% line won per reel' },
  ],
  line: [
    { name: 'Twine Line', price: 0, hold: 1.0, note: 'Snaps if you bully it.' },
    { name: 'Braided Line', price: 50, hold: 1.18, note: '+18% tension before snap' },
    { name: 'Steel Leader', price: 140, hold: 1.36, note: '+36% tension before snap' },
    { name: 'Moonthread Line', price: 320, hold: 1.55, note: '+55% tension before snap' },
  ],
  lure: [
    { name: 'Bread Crust', price: 0, charm: 1.0, note: 'The classics work.' },
    { name: 'Copper Spoon', price: 45, charm: 1.4, note: 'Bites sooner, rarer fish look' },
    { name: 'Glow Shrimp', price: 130, charm: 1.9, note: 'Night and deep fish rise to it' },
    { name: 'Golden Fly', price: 300, charm: 2.6, note: 'Legends notice this one' },
  ],
};
export const GEAR_KINDS = Object.keys(GEAR);

export const MODES = [
  { id: 'free', name: 'Free Day', blurb: 'Fish dawn to dark. The day is worth what you land.', clock: 'day' },
  { id: 'derby', name: 'Timed Derby', blurb: 'Five minutes on the clock. Most coins wins the pier.', clock: 'timer', seconds: 300 },
  { id: 'boss', name: 'Boss Hunt', blurb: 'One legend per water. Right hour, right depth, big fight.', clock: 'day' },
];

export const QUESTS = [
  { id: 'q-catch3', label: 'Land 3 fish', goal: 3, reward: 25, track: 'caught' },
  { id: 'q-rare', label: 'Land a Rare or better', goal: 1, reward: 40, track: 'rareCaught' },
  { id: 'q-earn', label: 'Earn 150 coins of fish', goal: 150, reward: 50, track: 'earned' },
  { id: 'q-two-waters', label: 'Catch in 2 different waters', goal: 2, reward: 35, track: 'waters' },
];

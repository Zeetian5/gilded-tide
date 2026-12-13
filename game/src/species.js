// species.js — the living catalogue of Gilded Tide: fourteen fish with
// their own drawn looks, four spots, four times of day, weather, and the
// tackle shop's rods, lures and baits. Everything the water can give you
// (and what it is worth) is named here; world.js rolls against it.

export const RARITY = [
  { name: 'Common', color: '#b8c7d9', stars: 1 },
  { name: 'Uncommon', color: '#5fd68a', stars: 2 },
  { name: 'Rare', color: '#4db8ff', stars: 3 },
  { name: 'Epic', color: '#c77dff', stars: 4 },
  { name: 'Legendary', color: '#ffc93c', stars: 5 },
];

// shape: len/depth scale the body, tail picks the tail fin, pattern is
// painted inside the body clip, extra adds a signature feature.
export const SPECIES = [
  { id: 'sunperch', name: 'Sunperch', rarity: 0, kg: [0.2, 0.9], price: 14, fight: 0.7,
    colors: ['#ffb340', '#ff7a3c', '#fff3c4'], len: 0.82, depth: 0.62, tail: 'fan', pattern: 'stripes',
    spots: { dock: 10, lily: 8, reef: 4, deep: 1 }, times: { dawn: 3, noon: 5, dusk: 3, night: 0.4 },
    note: 'Warm as a coin left in the sun.' },
  { id: 'copper_dace', name: 'Copper Dace', rarity: 0, kg: [0.15, 0.7], price: 11, fight: 0.6,
    colors: ['#d97b4f', '#a34d28', '#ffd9a8'], len: 0.9, depth: 0.44, tail: 'fork', pattern: 'scales',
    spots: { dock: 9, lily: 6, reef: 5, deep: 1 }, times: { dawn: 4, noon: 4, dusk: 4, night: 1 },
    note: 'Spends well at any market.' },
  { id: 'reed_pike', name: 'Reed Pike', rarity: 1, kg: [0.8, 3.2], price: 34, fight: 1.1,
    colors: ['#5da85c', '#2f6b3a', '#e8f5b0'], len: 1.35, depth: 0.4, tail: 'fork', pattern: 'spots',
    spots: { dock: 4, lily: 11, reef: 2, deep: 1 }, times: { dawn: 5, noon: 2, dusk: 5, night: 1 },
    note: 'A green arrow among the lilies.' },
  { id: 'ribbon_koi', name: 'Ribbon Koi', rarity: 1, kg: [0.6, 2.4], price: 42, fight: 0.9,
    colors: ['#fff6ec', '#ff5d73', '#ffb3c1'], len: 1.05, depth: 0.52, tail: 'ribbon', pattern: 'patches',
    spots: { dock: 5, lily: 9, reef: 2, deep: 0.5 }, times: { dawn: 5, noon: 3, dusk: 4, night: 0.6 },
    note: 'Trails its fins like festival streamers.' },
  { id: 'ember_trout', name: 'Ember Trout', rarity: 1, kg: [0.5, 2.1], price: 38, fight: 1.0,
    colors: ['#ff8a5c', '#c73e2e', '#ffe29a'], len: 1.1, depth: 0.5, tail: 'fan', pattern: 'spots',
    spots: { dock: 6, lily: 4, reef: 6, deep: 2 }, times: { dawn: 6, noon: 1.5, dusk: 6, night: 0.8 },
    note: 'Only bites while the sky is burning.' },
  { id: 'coral_snapper', name: 'Coral Snapper', rarity: 1, kg: [0.7, 2.8], price: 40, fight: 1.05,
    colors: ['#ff6b9d', '#d13d6e', '#ffd6e7'], len: 1.0, depth: 0.6, tail: 'fan', pattern: 'scales',
    spots: { dock: 2, lily: 1, reef: 12, deep: 3 }, times: { dawn: 3, noon: 5, dusk: 3, night: 1 },
    note: 'Pink as the reef it guards.' },
  { id: 'storm_mackerel', name: 'Storm Mackerel', rarity: 2, kg: [0.9, 3.6], price: 66, fight: 1.3,
    colors: ['#3e7cb1', '#1d4e6b', '#cfe8ff'], len: 1.3, depth: 0.42, tail: 'fork', pattern: 'stripes',
    spots: { dock: 3, lily: 0.5, reef: 8, deep: 7 }, times: { dawn: 4, noon: 3, dusk: 4, night: 2 },
    note: 'Arrives with the weather, leaves with it.' },
  { id: 'glass_eel', name: 'Glass Eel', rarity: 2, kg: [0.4, 1.6], price: 72, fight: 1.15,
    colors: ['#bfeef2', '#6fc3cf', '#ffffff'], len: 1.6, depth: 0.3, tail: 'ribbon', pattern: 'plain',
    spots: { dock: 2, lily: 5, reef: 4, deep: 8 }, times: { dawn: 1, noon: 0.4, dusk: 3, night: 7 },
    note: 'You see the river through it.' },
  { id: 'velvet_catfish', name: 'Velvet Catfish', rarity: 2, kg: [1.8, 6.5], price: 84, fight: 1.45,
    colors: ['#6b5b95', '#3d3466', '#d9cfff'], len: 1.25, depth: 0.58, tail: 'fan', pattern: 'plain', extra: 'whiskers',
    spots: { dock: 4, lily: 6, reef: 2, deep: 7 }, times: { dawn: 1.5, noon: 0.6, dusk: 4, night: 6 },
    note: 'Whiskers first, questions later.' },
  { id: 'moonkoi', name: 'Moonkoi', rarity: 3, kg: [1.2, 4.2], price: 150, fight: 1.35,
    colors: ['#f4f1ff', '#9d8cff', '#ffe9a8'], len: 1.12, depth: 0.55, tail: 'ribbon', pattern: 'patches', extra: 'crescent',
    spots: { dock: 1.5, lily: 6, reef: 2, deep: 4 }, times: { dawn: 0.6, noon: 0.2, dusk: 3, night: 8 },
    note: 'A crescent rides its flank.' },
  { id: 'pearl_sturgeon', name: 'Pearl Sturgeon', rarity: 3, kg: [3.5, 11], price: 190, fight: 1.7,
    colors: ['#cfd8dc', '#7d99a8', '#ffffff'], len: 1.45, depth: 0.5, tail: 'shark', pattern: 'scales', extra: 'pearls',
    spots: { dock: 1, lily: 1, reef: 5, deep: 9 }, times: { dawn: 3, noon: 2, dusk: 3, night: 3 },
    note: 'Armoured in river pearls.' },
  { id: 'lanternfish', name: 'Abyss Lanternfish', rarity: 3, kg: [0.8, 3.0], price: 175, fight: 1.5,
    colors: ['#2b3a67', '#141f3d', '#8ff7ff'], len: 1.0, depth: 0.66, tail: 'fan', pattern: 'spots', extra: 'lure',
    spots: { dock: 0.2, lily: 0.2, reef: 3, deep: 12 }, times: { dawn: 0.4, noon: 0.1, dusk: 2, night: 9 },
    note: 'Carries its own small moon.' },
  { id: 'gilded_arowana', name: 'Gilded Arowana', rarity: 4, kg: [2.2, 7.5], price: 420, fight: 1.85,
    colors: ['#ffd23c', '#e09f1f', '#fff7cc'], len: 1.4, depth: 0.52, tail: 'fan', pattern: 'scales', extra: 'whiskers',
    spots: { dock: 0.8, lily: 3, reef: 3, deep: 5 }, times: { dawn: 5, noon: 1, dusk: 5, night: 1.5 },
    note: 'The ledger has a page with its name.' },
  { id: 'king_marlin', name: 'King Tide Marlin', rarity: 4, kg: [9, 26], price: 650, fight: 2.2,
    colors: ['#2e6fd8', '#173f7d', '#bfe0ff'], len: 1.7, depth: 0.46, tail: 'shark', pattern: 'stripes', extra: 'spear',
    spots: { dock: 0.3, lily: 0.1, reef: 4, deep: 8 }, times: { dawn: 4, noon: 3, dusk: 4, night: 1 },
    note: 'The whole cove holds its breath.' },
];
export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

export const SPOTS = [
  { id: 'dock', name: 'Lantern Dock', icon: '⚓', blurb: 'Friendly water, honest fish.',
    sky: ['#ff9a5c', '#ffd98a'], water: ['#2e7fa8', '#14506e'] },
  { id: 'lily', name: 'Lily Hollow', icon: '❀', blurb: 'Koi and pike under the pads.',
    sky: ['#ffb3c1', '#ffe9c9'], water: ['#3d9b8a', '#1c5f57'] },
  { id: 'reef', name: 'Coral Reef', icon: '✿', blurb: 'Snapper, mackerel, bright trouble.',
    sky: ['#5cc8ff', '#d8f7ff'], water: ['#1fa8c9', '#0b5f7d'] },
  { id: 'deep', name: 'Deep Trench', icon: '☾', blurb: 'Lanternfish and legends below.',
    sky: ['#3b3f7d', '#8a6bb8'], water: ['#274b8f', '#0e2450'] },
];
export const SPOT_BY_ID = Object.fromEntries(SPOTS.map((s) => [s.id, s]));

export const TIMES = [
  { id: 'dawn', name: 'Dawn', icon: '☀', clock: '06:10' },
  { id: 'noon', name: 'Noon', icon: '●', clock: '12:40' },
  { id: 'dusk', name: 'Dusk', icon: '◐', clock: '18:35' },
  { id: 'night', name: 'Night', icon: '☾', clock: '21:50' },
];
export const TIME_BY_ID = Object.fromEntries(TIMES.map((t) => [t.id, t]));

export const WEATHERS = [
  { id: 'clear', name: 'Clear & calm', bite: 1.0, rare: 1.0 },
  { id: 'breeze', name: 'Sea breeze', bite: 1.15, rare: 1.1 },
  { id: 'rain', name: 'Soft rain', bite: 1.3, rare: 1.25 },
  { id: 'golden', name: 'Golden hour', bite: 1.1, rare: 1.6 },
];

// Gear that changes the cast: rods reach farther and forgive tension,
// lures tilt rarity, bait is spent per cast and sharpens the bite.
export const RODS = [
  { id: 'willow', name: 'Willow Wand', price: 0, reach: 0.82, forgive: 0.85, icon: '⌒',
    blurb: 'Bends like it means it.' },
  { id: 'bamboo', name: 'Bamboo Master', price: 180, reach: 0.95, forgive: 1.0, icon: '⌒',
    blurb: 'Longer casts, calmer line.' },
  { id: 'carbon', name: 'Carbon Tide', price: 460, reach: 1.08, forgive: 1.18, icon: '⌒',
    blurb: 'Feather light, trench strong.' },
  { id: 'gilded', name: 'Gilded Ledger Rod', price: 1100, reach: 1.2, forgive: 1.4, icon: '♛',
    blurb: 'The cove knows this silhouette.' },
];
export const LURES = [
  { id: 'cork', name: 'Cork & Hope', price: 0, rare: 1.0, icon: '●', blurb: 'It floats. Mostly.' },
  { id: 'spoon', name: 'Copper Spoon', price: 140, rare: 1.35, icon: '◆', blurb: 'Flashes like a dropped coin.' },
  { id: 'prism', name: 'Prism Minnow', price: 380, rare: 1.8, icon: '✦', blurb: 'Every colour a fish dreams of.' },
  { id: 'moonlure', name: 'Moonlit Lure', price: 900, rare: 2.5, icon: '☾', blurb: 'Glows with borrowed moonlight.' },
];
export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', price: 2, bite: 1.0, window: 1.0, icon: '·', blurb: 'The classics never die.' },
  { id: 'worm', name: 'Garden Worm', price: 6, bite: 1.25, window: 1.15, icon: '~', blurb: 'Wriggles with conviction.' },
  { id: 'shrimp', name: 'Pink Shrimp', price: 14, bite: 1.5, window: 1.3, icon: '🦐', blurb: 'Reef royalty cannot resist.' },
  { id: 'star', name: 'Star Anise Paste', price: 30, bite: 1.9, window: 1.5, icon: '✶', blurb: 'Smells like a festival.' },
];
export const ROD_BY_ID = Object.fromEntries(RODS.map((r) => [r.id, r]));
export const LURE_BY_ID = Object.fromEntries(LURES.map((r) => [r.id, r]));
export const BAIT_BY_ID = Object.fromEntries(BAITS.map((r) => [r.id, r]));

export const QUESTS = [
  { id: 'first_five', name: 'Fill the bucket', goal: 5, metric: 'catches', reward: 60 },
  { id: 'three_species', name: 'Three species day', goal: 3, metric: 'species', reward: 90 },
  { id: 'rare_one', name: 'A rare glint', goal: 1, metric: 'rare', reward: 140 },
  { id: 'heavy', name: 'Ten kilos of tide', goal: 10, metric: 'weight', reward: 160 },
  { id: 'rich_day', name: 'Worth the lantern oil', goal: 500, metric: 'value', reward: 220 },
];

export const BADGES = [
  { id: 'first', name: 'First Catch', icon: '🎣' },
  { id: 'bucket', name: 'Full Bucket', icon: '🪣' },
  { id: 'rare', name: 'Rare Glint', icon: '✦' },
  { id: 'night', name: 'Night Owl', icon: '☾' },
  { id: 'legend', name: 'Legend Touched', icon: '♛' },
  { id: 'rich', name: 'Golden Day', icon: '◉' },
];

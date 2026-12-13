// shots.js — deterministic screenshot staging. Each scene is reached by
// playing through the real world APIs (start the day, buy gear, land fish
// into the ledger), then arranging the exact moment the shot must show:
// a hooked fish mid-fight, the tackle stall, a night bite, a landed legend.

import { SPECIES_BY_ID } from './species.js';
import { startDay, buyItem, splash } from './world.js';

function land(state, speciesId, kg, value, spot, time) {
  const sp = SPECIES_BY_ID[speciesId];
  state.log.unshift({ speciesId, kg, value, spot, time, rarity: sp.rarity });
  state.speciesSeen.add(speciesId);
  state.totalKg = +(state.totalKg + kg).toFixed(2);
  state.totalValue += value;
  state.bestKg = Math.max(state.bestKg, kg);
  state.badges.add('first');
  if (sp.rarity >= 2) state.badges.add('rare');
  if (time === 'night') state.badges.add('night');
  if (state.log.length >= 8) state.badges.add('bucket');
}

function dressDay(state) {
  startDay(state);
  state.coins = 486;
  buyItem(state, 'rods', 'bamboo');
  buyItem(state, 'lures', 'spoon');
  state.coins = 342;
  state.bait = 'shrimp';
  state.baitStock = { crumb: 9, worm: 6, shrimp: 5, star: 1 };
  state.day = 3;
  state.casts = 14;
  // a morning's honest work, oldest first so the log reads newest on top
  land(state, 'sunperch', 0.62, 16, 'dock', 'dawn');
  land(state, 'copper_dace', 0.44, 12, 'dock', 'dawn');
  land(state, 'reed_pike', 1.84, 47, 'lily', 'dawn');
  land(state, 'ribbon_koi', 1.26, 52, 'lily', 'noon');
  land(state, 'coral_snapper', 1.58, 55, 'reef', 'noon');
  land(state, 'storm_mackerel', 2.31, 88, 'reef', 'dusk');
  state.questsDone.add('first_five');
  state.questsDone.add('three_species');
  state.questsDone.add('rare_one');
}

function hookFish(state, speciesId, kg, value, { tension, dist, stamina, x, y, surge = 0 }) {
  const sp = SPECIES_BY_ID[speciesId];
  state.bobber = { x, y, sx: 268, sy: 392, tx: x + 90, ty: y, t: 1, dip: 10 };
  state.fish = {
    species: sp, kg, value, dist, stamina, tension,
    surge, surgeT: 2.4, x, y, vx: 0, thrash: 2.1,
  };
  state.phase = 'hooked';
  state.reeling = true;
  state.banner = `Hooked — ${sp.name}!`;
  state.bannerT = 3;
  state.message = 'Hold SPACE to reel. Ease off when it surges!';
  splash(state, x, y, 30);
}

export function stageShot(state, name) {
  dressDay(state);
  if (name === 'cover') {
    // dusk on the dock, an Ember Trout surging against a bent rod
    state.spot = 'dock';
    state.time = 'dusk';
    state.clockMin = 18 * 60 + 35;
    state.weather = { id: 'golden', name: 'Golden hour', bite: 1.1, rare: 1.6 };
    hookFish(state, 'ember_trout', 1.92, 74, {
      tension: 64, dist: 46, stamina: 58, x: 618, y: 548, surge: 0.8,
    });
    state.t = 12.4;
  } else if (name === 'shop') {
    state.spot = 'reef';
    state.time = 'noon';
    state.clockMin = 12 * 60 + 40;
    state.weather = { id: 'breeze', name: 'Sea breeze', bite: 1.15, rare: 1.1 };
    state.coins = 612;
    state.phase = 'shop';
    state.banner = '';
    state.bannerT = 0;
    state.t = 8.2;
  } else if (name === 'night') {
    // the Deep Trench at night: a lanternfish on, glow-worm water
    state.spot = 'deep';
    state.time = 'night';
    state.clockMin = 21 * 60 + 50;
    state.weather = { id: 'clear', name: 'Clear & calm', bite: 1, rare: 1 };
    land(state, 'glass_eel', 0.98, 81, 'deep', 'night');
    land(state, 'velvet_catfish', 3.42, 112, 'deep', 'night');
    state.questsDone.add('heavy');
    hookFish(state, 'lanternfish', 2.18, 236, {
      tension: 52, dist: 58, stamina: 66, x: 648, y: 566,
    });
    state.t = 20.6;
  } else if (name === 'landed') {
    state.spot = 'lily';
    state.time = 'dawn';
    state.clockMin = 6 * 60 + 48;
    state.weather = { id: 'golden', name: 'Golden hour', bite: 1.1, rare: 1.6 };
    const sp = SPECIES_BY_ID.gilded_arowana;
    land(state, 'gilded_arowana', 5.64, 618, 'lily', 'dawn');
    state.questsDone.add('heavy');
    state.questsDone.add('rich_day');
    state.badges.add('legend');
    state.badges.add('rich');
    state.landed = {
      speciesId: sp.id, species: sp, kg: 5.64, value: 618,
      spot: 'lily', time: 'dawn', rarity: sp.rarity, isNew: true,
    };
    state.phase = 'landed';
    state.banner = 'Gilded Arowana landed — 5.64 kg!';
    state.bannerT = 3;
    state.message = 'SPACE to keep fishing · S shop · Enter ends the day';
    state.t = 6.8;
  } else {
    state.phase = 'title';
  }
  return state;
}

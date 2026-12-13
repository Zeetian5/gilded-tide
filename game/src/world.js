// world.js — the day itself: state, casting, the bite you must read,
// the tension fight, the ledger, the shop and the quests. Rendering reads
// this state; input.js pokes it through the actions exported here.

import { Rng, dailySeed } from './random.js';
import {
  SPECIES, SPECIES_BY_ID, SPOTS, TIMES, WEATHERS, RODS, LURES, BAITS,
  ROD_BY_ID, LURE_BY_ID, BAIT_BY_ID, QUESTS,
} from './species.js';

export const PHASES = ['title', 'idle', 'charging', 'casting', 'waiting', 'hooked', 'landed', 'shop', 'summary'];

export function newGame(seedText) {
  const rng = new Rng(seedText ?? dailySeed());
  const state = {
    rng,
    seedText: seedText ?? dailySeed(),
    phase: 'title',
    day: 1,
    clockMin: 6 * 60 + 10, // 06:10, dawn on the dock
    spot: 'dock',
    time: 'dawn',
    weather: rng.pick(WEATHERS),
    coins: 120,
    rod: 'willow',
    lure: 'cork',
    bait: 'worm',
    baitStock: { crumb: 12, worm: 8, shrimp: 3, star: 1 },
    ownedRods: ['willow'],
    ownedLures: ['cork'],
    // the day's ledger
    log: [],            // {speciesId, kg, value, spot, time, rarity}
    speciesSeen: new Set(),
    totalKg: 0,
    totalValue: 0,
    bestKg: 0,
    casts: 0,
    badges: new Set(),
    questsDone: new Set(),
    banner: '',
    bannerT: 0,
    message: 'Hold SPACE to charge your cast.',
    // cast + bobber
    power: 0,
    powerDir: 1,
    bobber: null,       // {x, y, tx, ty, t, dip}
    waitT: 0,
    biteAt: 0,
    nibbleAt: 0,
    biting: false,
    biteWindow: 0,
    pendingFish: null,
    // the fight
    fish: null,         // {species, kg, value, dist, stamina, tension, surge, surgeT, x, y, vx}
    reeling: false,
    particles: [],
    ripples: [],
    swimmers: [],
    t: 0,
    landed: null,
    shopTab: 'rods',
    summary: null,
  };
  seedSwimmers(state);
  return state;
}

function seedSwimmers(state) {
  state.swimmers = [];
  for (let i = 0; i < 7; i++) {
    state.swimmers.push({
      species: state.rng.pick(SPECIES.slice(0, 8)),
      x: state.rng.range(420, 860),
      y: state.rng.range(470, 720),
      dir: state.rng.chance(0.5) ? 1 : -1,
      speed: state.rng.range(9, 26),
      scale: state.rng.range(0.5, 0.95),
      phase: state.rng.range(0, Math.PI * 2),
    });
  }
}

export function rodOf(state) { return ROD_BY_ID[state.rod]; }
export function lureOf(state) { return LURE_BY_ID[state.lure]; }
export function baitOf(state) { return BAIT_BY_ID[state.bait]; }

export function clockLabel(state) {
  const h = Math.floor(state.clockMin / 60) % 24;
  const m = state.clockMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function setBanner(state, text) {
  state.banner = text;
  state.bannerT = 3.2;
}

function advanceClock(state, minutes) {
  state.clockMin += minutes;
  // the light follows the clock unless the player pinned a time
  const h = state.clockMin / 60;
  if (h >= 21 || h < 5) state.time = 'night';
  else if (h >= 17.5) state.time = 'dusk';
  else if (h >= 10.5) state.time = 'noon';
  else state.time = 'dawn';
}

// ---- rolling what bites -------------------------------------------------

export function rollFish(state) {
  const bait = baitOf(state);
  const lure = lureOf(state);
  const pairs = SPECIES.map((sp) => {
    let w = (sp.spots[state.spot] ?? 0.5) * (sp.times[state.time] ?? 1);
    // rare fish care about lure and weather far more than common ones
    if (sp.rarity >= 2) w *= lure.rare * state.weather.rare;
    if (sp.rarity >= 3) w *= Math.sqrt(lure.rare);
    // a long cast reaches deeper, richer water
    if (state.bobber && state.bobber.tx > 720 && sp.rarity >= 2) w *= 1.5;
    return [sp, w];
  });
  const species = state.rng.weighted(pairs);
  const t = Math.pow(state.rng.next(), 1.6); // most fish are modest
  const kg = +(species.kg[0] + t * (species.kg[1] - species.kg[0])).toFixed(2);
  const sizeFactor = 0.55 + (kg / species.kg[1]) * 1.15;
  const value = Math.max(3, Math.round(species.price * sizeFactor * (0.9 + state.rng.next() * 0.25)));
  return { species, kg, value };
}

// ---- actions ------------------------------------------------------------

export function startDay(state) {
  state.phase = 'idle';
  setBanner(state, `Day ${state.day} — ${state.weather.name} over the cove`);
  state.message = 'Hold SPACE to charge, release to cast.';
}

export function beginCharge(state) {
  if (state.phase !== 'idle') return;
  if ((state.baitStock[state.bait] ?? 0) <= 0) {
    state.message = `Out of ${baitOf(state).name}! Press B for bait, S for the shop.`;
    return;
  }
  state.phase = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const rod = rodOf(state);
  state.baitStock[state.bait] -= 1;
  state.casts += 1;
  const reach = 430 + state.power * 430 * rod.reach;
  const tx = Math.min(862, 300 + reach * 0.78);
  const ty = 452 + state.power * 205 + state.rng.range(-14, 14);
  state.bobber = { x: 268, y: 392, sx: 268, sy: 392, tx, ty, t: 0, dip: 0 };
  state.phase = 'casting';
  state.message = state.power > 0.85 ? 'A mighty cast — deep water!' : 'The bobber kisses the water…';
  advanceClock(state, 4);
}

function scheduleBite(state) {
  const bait = baitOf(state);
  const base = state.rng.range(2.2, 6.5);
  state.biteAt = base / (bait.bite * state.weather.bite);
  state.nibbleAt = state.biteAt * state.rng.range(0.35, 0.7);
  state.waitT = 0;
  state.biting = false;
  state.pendingFish = rollFish(state);
}

// Pressing SPACE while waiting: read the water. A nibble is a lie;
// the real bite plunges the bobber and rings the surface.
export function tryHook(state) {
  if (state.phase !== 'waiting') return 'none';
  if (state.biting) {
    const f = state.pendingFish;
    state.fish = {
      species: f.species, kg: f.kg, value: f.value,
      dist: 100, stamina: 55 + f.species.fight * 45, tension: 34,
      surge: 0, surgeT: state.rng.range(1.6, 3.2),
      x: state.bobber.tx, y: state.bobber.ty, vx: 0, thrash: 0,
    };
    state.phase = 'hooked';
    state.biting = false;
    setBanner(state, `Hooked — ${f.species.name}!`);
    state.message = 'Hold SPACE to reel. Ease off when it surges!';
    splash(state, state.fish.x, state.fish.y, 26);
    return 'hooked';
  }
  // struck at a nibble (or nothing): the fish is gone, bait wasted
  state.phase = 'idle';
  state.bobber = null;
  state.pendingFish = null;
  state.message = 'Too soon — that was only a nibble. Cast again.';
  setBanner(state, 'It slipped away…');
  advanceClock(state, 6);
  return 'scared';
}

export function setReeling(state, on) {
  state.reeling = on;
}

function landFish(state) {
  const f = state.fish;
  const entry = {
    speciesId: f.species.id, kg: f.kg, value: f.value,
    spot: state.spot, time: state.time, rarity: f.species.rarity,
  };
  const isNew = !state.speciesSeen.has(f.species.id);
  state.log.unshift(entry);
  state.speciesSeen.add(f.species.id);
  state.totalKg = +(state.totalKg + f.kg).toFixed(2);
  state.totalValue += f.value;
  state.bestKg = Math.max(state.bestKg, f.kg);
  state.landed = { ...entry, species: f.species, isNew };
  state.fish = null;
  state.bobber = null;
  state.phase = 'landed';
  splash(state, 470, 560, 40);
  setBanner(state, `${f.species.name} landed — ${f.kg.toFixed(2)} kg!`);
  state.message = 'SPACE to keep fishing · S shop · Enter ends the day';
  awardBadges(state, entry);
  checkQuests(state);
  advanceClock(state, 12);
}

function snapLine(state) {
  const name = state.fish.species.name;
  state.fish = null;
  state.bobber = null;
  state.phase = 'idle';
  setBanner(state, 'The line snapped!');
  state.message = `The ${name} is gone. A kinder rod forgives tension.`;
  advanceClock(state, 8);
}

function awardBadges(state, entry) {
  const give = (id) => state.badges.add(id);
  if (state.log.length >= 1) give('first');
  if (state.log.length >= 8) give('bucket');
  if (entry.rarity >= 2) give('rare');
  if (entry.time === 'night') give('night');
  if (entry.rarity >= 4) give('legend');
  if (state.totalValue >= 500) give('rich');
}

export function questProgress(state, quest) {
  switch (quest.metric) {
    case 'catches': return state.log.length;
    case 'species': return state.speciesSeen.size;
    case 'rare': return state.log.filter((e) => e.rarity >= 2).length;
    case 'weight': return Math.floor(state.totalKg);
    case 'value': return state.totalValue;
    default: return 0;
  }
}

function checkQuests(state) {
  for (const q of QUESTS) {
    if (!state.questsDone.has(q.id) && questProgress(state, q) >= q.goal) {
      state.questsDone.add(q.id);
      state.coins += q.reward;
      setBanner(state, `Quest done: ${q.name} (+${q.reward} coins)`);
    }
  }
}

// ---- shop & day end -----------------------------------------------------

export function openShop(state) {
  if (['idle', 'landed', 'title'].includes(state.phase)) state.phase = 'shop';
}
export function closeShop(state) {
  if (state.phase === 'shop') state.phase = 'idle';
}

export function buyItem(state, kind, id) {
  const table = kind === 'rods' ? RODS : kind === 'lures' ? LURES : BAITS;
  const item = table.find((i) => i.id === id);
  if (!item) return false;
  if (kind === 'bait') {
    if (state.coins < item.price * 5) return false;
    state.coins -= item.price * 5;
    state.baitStock[id] = (state.baitStock[id] ?? 0) + 5;
    state.bait = id;
    return true;
  }
  const owned = kind === 'rods' ? state.ownedRods : state.ownedLures;
  if (owned.includes(id)) {
    if (kind === 'rods') state.rod = id; else state.lure = id;
    return true;
  }
  if (state.coins < item.price) return false;
  state.coins -= item.price;
  owned.push(id);
  if (kind === 'rods') state.rod = id; else state.lure = id;
  setBanner(state, `${item.name} equipped!`);
  return true;
}

export function sellCatch(state) {
  const gained = state.totalValue;
  state.coins += gained;
  return gained;
}

export function endDay(state) {
  const gained = sellCatch(state);
  state.summary = {
    day: state.day, catches: state.log.length, kg: state.totalKg,
    value: gained, species: state.speciesSeen.size, bestKg: state.bestKg,
    coins: state.coins, quests: state.questsDone.size,
  };
  state.phase = 'summary';
  return state.summary;
}

export function nextDay(state) {
  state.day += 1;
  state.clockMin = 6 * 60 + 10;
  state.time = 'dawn';
  state.weather = state.rng.pick(WEATHERS);
  state.log = [];
  state.speciesSeen = new Set();
  state.totalKg = 0;
  state.totalValue = 0;
  state.bestKg = 0;
  state.casts = 0;
  state.questsDone = new Set();
  state.phase = 'idle';
  setBanner(state, `Day ${state.day} — ${state.weather.name}`);
  state.message = 'A fresh ledger page. Hold SPACE to cast.';
}

export function cycleSpot(state, dir = 1) {
  const i = SPOTS.findIndex((s) => s.id === state.spot);
  state.spot = SPOTS[(i + dir + SPOTS.length) % SPOTS.length].id;
  seedSwimmers(state);
  state.message = `${SPOTS.find((s) => s.id === state.spot).name} — ${SPOTS.find((s) => s.id === state.spot).blurb}`;
}
export function setSpot(state, id) {
  if (SPOTS.some((s) => s.id === id)) { state.spot = id; seedSwimmers(state); }
}
export function cycleTime(state) {
  const i = TIMES.findIndex((t) => t.id === state.time);
  const next = TIMES[(i + 1) % TIMES.length];
  state.time = next.id;
  const [h, m] = next.clock.split(':').map(Number);
  state.clockMin = h * 60 + m;
  state.message = `${next.name} light on the water. Different fish wake now.`;
}
export function cycleBait(state) {
  const i = BAITS.findIndex((b) => b.id === state.bait);
  for (let k = 1; k <= BAITS.length; k++) {
    const cand = BAITS[(i + k) % BAITS.length];
    if ((state.baitStock[cand.id] ?? 0) > 0) { state.bait = cand.id; break; }
  }
  state.message = `Bait: ${baitOf(state).name} ×${state.baitStock[state.bait] ?? 0}`;
}

// ---- particles ----------------------------------------------------------

export function splash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: state.rng.range(-90, 90), vy: state.rng.range(-190, -40),
      life: state.rng.range(0.4, 0.9), r: state.rng.range(1.5, 4),
    });
  }
  state.ripples.push({ x, y, r: 6, life: 1 });
}

// ---- per-frame update ---------------------------------------------------

export function update(state, dt) {
  state.t += dt;
  if (state.bannerT > 0) state.bannerT -= dt;

  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += 46 * dt; r.life -= dt * 0.8; }
  state.ripples = state.ripples.filter((r) => r.life > 0);
  for (const s of state.swimmers) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 890) s.dir = -1;
    if (s.x < 380) s.dir = 1;
  }

  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 1.15;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }

  if (state.phase === 'casting' && state.bobber) {
    const b = state.bobber;
    b.t += dt * 1.7;
    const t = Math.min(1, b.t);
    b.x = b.sx + (b.tx - b.sx) * t;
    b.y = b.sy + (b.ty - b.sy) * t - Math.sin(t * Math.PI) * 150;
    if (t >= 1) {
      state.phase = 'waiting';
      splash(state, b.tx, b.ty, 12);
      scheduleBite(state);
      state.message = 'Watch the bobber… a nibble lies, a plunge tells.';
    }
  }

  if (state.phase === 'waiting') {
    state.waitT += dt;
    const b = state.bobber;
    if (b) {
      const nibbling = state.waitT > state.nibbleAt && state.waitT < state.nibbleAt + 0.55;
      b.dip = nibbling ? Math.sin((state.waitT - state.nibbleAt) * 14) * 3 : Math.sin(state.t * 2.2) * 1.6;
      if (nibbling && state.rng.chance(dt * 3)) {
        state.ripples.push({ x: b.tx, y: b.ty, r: 4, life: 0.7 });
      }
    }
    if (!state.biting && state.waitT >= state.biteAt) {
      state.biting = true;
      state.biteWindow = 0.85 * baitOf(state).window;
      if (b) { b.dip = 13; splash(state, b.tx, b.ty, 16); }
      state.message = 'NOW! Strike with SPACE!';
    }
    if (state.biting) {
      state.biteWindow -= dt;
      if (b) b.dip = 11 + Math.sin(state.t * 26) * 3;
      if (state.biteWindow <= 0) {
        state.biting = false;
        state.phase = 'idle';
        state.bobber = null;
        state.pendingFish = null;
        state.message = 'It spat the hook. Watch for the plunge, then strike.';
        setBanner(state, 'Missed the bite…');
        advanceClock(state, 5);
      }
    }
  }

  if (state.phase === 'hooked' && state.fish) {
    const f = state.fish;
    const rod = rodOf(state);
    f.thrash += dt * (4 + f.species.fight * 3);
    f.surgeT -= dt;
    if (f.surgeT <= 0) {
      f.surge = state.rng.range(0.7, 1.3);
      f.surgeT = state.rng.range(1.8, 3.4);
      splash(state, f.x, f.y, 18);
      state.message = 'It surges — ease off the reel!';
    }
    if (f.surge > 0) f.surge -= dt;

    const surgePower = f.surge > 0 ? 1.9 : 1;
    if (state.reeling) {
      const inZone = f.tension > 38 && f.tension < 78;
      f.dist -= dt * (inZone ? 15 : 10.5) * (1.15 - f.species.fight * 0.14);
      f.tension += dt * 30 * surgePower * f.species.fight / rod.forgive;
      f.stamina -= dt * (inZone ? 11 : 7);
    } else {
      f.tension -= dt * 42;
      f.dist += dt * 4.2 * surgePower * f.species.fight;
      f.stamina = Math.min(100, f.stamina + dt * 3.5);
    }
    if (f.stamina <= 0) { f.dist -= dt * 16; f.tension -= dt * 18; }
    f.tension = Math.max(0, f.tension);
    f.dist = Math.min(112, f.dist);

    // the fish works its way toward the dock as distance falls
    const targetX = 330 + (f.dist / 100) * (state.bobber ? state.bobber.tx - 330 : 420);
    f.x += (targetX - f.x) * Math.min(1, dt * 3.2) + Math.sin(f.thrash) * 26 * dt;
    f.y += ((state.bobber ? state.bobber.ty : 560) - f.y) * Math.min(1, dt * 2.4);
    if (state.rng.chance(dt * 7)) splash(state, f.x, f.y, 5);

    if (f.tension >= 100) snapLine(state);
    else if (f.dist <= 2) landFish(state);
    else if (f.dist >= 112) {
      state.fish = null; state.bobber = null; state.phase = 'idle';
      setBanner(state, 'It shook free at range…');
      state.message = 'Keep some pressure on — never fully slack.';
      advanceClock(state, 7);
    }
  }
}

export { SPECIES_BY_ID };

// render.js — composition: top bar, the scene with line and bobber, the
// tension fight, the stacked ledger panel, and the shop / landed /
// summary / title overlays. All plates are solid; nothing truncates.

import {
  VIEW, drawScene, drawAngler, rodTipFor, drawFish, plate, roundRect, text, registerSpecies,
} from './art.js';
import {
  SPECIES_BY_ID, RARITY, SPOTS, SPOT_BY_ID, TIMES, TIME_BY_ID, RODS, LURES, BAITS,
  BADGES, QUESTS,
} from './species.js';
import { clockLabel, rodOf, lureOf, baitOf, questProgress } from './world.js';

registerSpecies(SPECIES_BY_ID);

const INK = '#23204a';
const CREAM = '#fff6e8';
const GOLD = '#ffc93c';
const PANEL_X = VIEW.sceneW;

export function render(ctx, state) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(ctx, state);
  drawLineAndBobber(ctx, state);
  drawHookedFish(ctx, state);
  const tip = rodTipFor(state);
  drawAngler(ctx, state, tip);
  drawLine(ctx, state, tip);
  drawParticles(ctx, state);
  if (state.phase === 'charging') drawPower(ctx, state);
  if (state.phase === 'hooked') drawFightHud(ctx, state);
  if (state.biting) drawBiteAlert(ctx, state);
  drawBanner(ctx, state);
  drawMessage(ctx, state);
  drawPanel(ctx, state);
  drawTopBar(ctx, state);
  if (state.phase === 'shop') drawShop(ctx, state);
  if (state.phase === 'landed') drawLanded(ctx, state);
  if (state.phase === 'summary') drawSummary(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
}

// ---- line, bobber, fight ------------------------------------------------

function lineEnd(state) {
  if (state.phase === 'hooked' && state.fish) return { x: state.fish.x + 30, y: state.fish.y - 6 };
  if (state.bobber) return { x: state.bobber.x, y: state.bobber.y + (state.bobber.dip ?? 0) };
  return null;
}

function drawLine(ctx, state, tip) {
  const end = lineEnd(state);
  if (!end) return;
  const hooked = state.phase === 'hooked';
  const tension = hooked ? state.fish.tension : 0;
  ctx.strokeStyle = hooked && tension > 78 ? '#ff5d5d' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = hooked ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  if (hooked) {
    ctx.lineTo(end.x, end.y);
  } else {
    const sag = state.phase === 'casting' ? 6 : 44;
    ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  }
  ctx.stroke();
}

function drawLineAndBobber(ctx, state) {
  const b = state.bobber;
  if (!b || state.phase === 'hooked') return;
  const y = b.y + (b.dip ?? 0);
  if (state.phase === 'waiting') {
    // ripples + a shadow circling under the bobber
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 16 + i * 15 + Math.sin(state.t * 2.4 - i) * 3;
      ctx.globalAlpha = 0.55 - i * 0.15;
      ctx.beginPath(); ctx.ellipse(b.tx, b.ty + 4, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (state.pendingFish) {
      const a = state.t * 0.9;
      ctx.save();
      ctx.globalAlpha = 0.55;
      drawFish(ctx, state.pendingFish.species,
        b.tx + Math.cos(a) * 56, b.ty + 34 + Math.sin(a * 2) * 8,
        62, Math.cos(a) > 0 ? -1 : 1, Math.sin(state.t * 6) * 0.2);
      ctx.restore();
    }
  }
  // bobber: red top, white belly, stem
  ctx.fillStyle = '#fff6ec';
  ctx.beginPath(); ctx.arc(b.x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(b.x, y, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(b.x - 10, y - 2.4, 20, 4.8);
  ctx.strokeStyle = '#2b2b4a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(b.x, y - 9); ctx.lineTo(b.x, y - 22); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(b.x, y - 24, 4, 0, Math.PI * 2); ctx.fill();
}

function drawHookedFish(ctx, state) {
  if (state.phase !== 'hooked' || !state.fish) return;
  const f = state.fish;
  const size = 92 + Math.min(70, f.kg * 7);
  const leap = Math.max(0, Math.sin(f.thrash * 0.55)) * (f.surge > 0 ? 34 : 14);
  // shadow + foam ring
  ctx.fillStyle = 'rgba(10,40,70,0.35)';
  ctx.beginPath(); ctx.ellipse(f.x, f.y + 16, size * 0.55, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(f.x, f.y + 10, size * 0.5, 15, 0, 0, Math.PI * 2); ctx.stroke();
  drawFish(ctx, f.species, f.x, f.y - leap, size, -1, Math.sin(f.thrash) * 0.5);
  // name plate over the fight
  const label = `${f.species.name} · ${f.kg.toFixed(2)} kg`;
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(label).width + 30;
  plate(ctx, f.x - w / 2, f.y - leap - size * 0.62 - 34, w, 30, 'rgba(28,24,64,0.92)', RARITY[f.species.rarity].color, 15);
  text(ctx, label, f.x, f.y - leap - size * 0.62 - 19, { size: 16, color: '#fff', weight: 700, align: 'center' });
}

function drawParticles(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const p of state.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.8);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2.4;
  for (const r of state.ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.8;
    ctx.beginPath(); ctx.ellipse(r.x, r.y + 4, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawPower(ctx, state) {
  const x = 330, y = 648, w = 430, h = 30;
  plate(ctx, x - 14, y - 40, w + 28, 92, 'rgba(28,24,64,0.92)', GOLD, 16);
  text(ctx, 'CAST POWER — release to throw', x, y - 20, { size: 15, color: GOLD, weight: 700 });
  roundRect(ctx, x, y, w, h, 15);
  ctx.fillStyle = '#3a3568'; ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#5fd68a'); g.addColorStop(0.6, GOLD); g.addColorStop(1, '#ff5d5d');
  roundRect(ctx, x, y, Math.max(18, w * state.power), h, 15);
  ctx.fillStyle = g; ctx.fill();
  // sweet-spot notch
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * 0.82 - 2, y - 5, 4, h + 10);
  text(ctx, 'deep water →', x + w, y + h + 18, { size: 13, color: '#cfd6ff', align: 'right', weight: 600 });
}

function drawFightHud(ctx, state) {
  const f = state.fish;
  const x = 300, y = 664, w = 520;
  plate(ctx, x - 16, y - 56, w + 32, 136, 'rgba(28,24,64,0.94)', f.surge > 0 ? '#ff5d5d' : GOLD, 16);
  text(ctx, f.surge > 0 ? '⚠ IT SURGES — EASE OFF!' : 'TENSION — keep the needle in the green',
    x, y - 32, { size: 16, color: f.surge > 0 ? '#ff9a9a' : GOLD, weight: 700 });
  // tension track with green zone
  roundRect(ctx, x, y - 16, w, 26, 13);
  ctx.fillStyle = '#3a3568'; ctx.fill();
  roundRect(ctx, x + w * 0.38, y - 16, w * 0.4, 26, 8);
  ctx.fillStyle = 'rgba(95,214,138,0.85)'; ctx.fill();
  roundRect(ctx, x + w * 0.82, y - 16, w * 0.18, 26, 8);
  ctx.fillStyle = 'rgba(255,93,93,0.85)'; ctx.fill();
  const nx = x + w * Math.min(1, f.tension / 100);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 24); ctx.lineTo(nx - 9, y - 40); ctx.lineTo(nx + 9, y - 40);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 18, 5, 30);
  // distance + stamina bars
  bar(ctx, x, y + 34, w * 0.62, 15, 1 - f.dist / 112, '#4db8ff', `DISTANCE ${Math.max(0, Math.round(f.dist))} m`);
  bar(ctx, x + w * 0.66, y + 34, w * 0.34, 15, Math.max(0, f.stamina) / 100, '#5fd68a', 'FISH STAMINA');
  text(ctx, state.reeling ? 'REELING…' : 'hold SPACE to reel', x + w, y + 66,
    { size: 14, color: state.reeling ? '#8ff0b3' : '#cfd6ff', weight: 700, align: 'right' });
}

function bar(ctx, x, y, w, h, frac, color, label) {
  text(ctx, label, x, y - 9, { size: 11.5, color: '#cfd6ff', weight: 700 });
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = '#3a3568'; ctx.fill();
  if (frac > 0.01) {
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = color; ctx.fill();
  }
}

function drawBiteAlert(ctx, state) {
  const b = state.bobber;
  if (!b) return;
  const pulse = 1 + Math.sin(state.t * 18) * 0.12;
  ctx.save();
  ctx.translate(b.tx, b.ty - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '!', 0, 2, { size: 36, color: '#fff', weight: 900, align: 'center' });
  ctx.restore();
  plate(ctx, b.tx - 92, b.ty - 132, 184, 32, 'rgba(28,24,64,0.94)', '#ff9a5c', 16);
  text(ctx, 'STRIKE! Press SPACE', b.tx, b.ty - 116, { size: 16, color: '#ffd98a', weight: 800, align: 'center' });
}

function drawBanner(ctx, state) {
  if (!state.banner || state.bannerT <= 0) return;
  ctx.font = '700 19px Georgia, serif';
  const w = Math.min(640, ctx.measureText(state.banner).width + 52);
  const x = VIEW.sceneW / 2 - w / 2;
  const y = VIEW.top + 18;
  ctx.globalAlpha = Math.min(1, state.bannerT);
  plate(ctx, x, y, w, 40, 'rgba(28,24,64,0.94)', GOLD, 20);
  text(ctx, state.banner, VIEW.sceneW / 2, y + 21, { size: 19, color: '#ffe9a8', weight: 700, align: 'center' });
  ctx.globalAlpha = 1;
}

function drawMessage(ctx, state) {
  if (['shop', 'title', 'summary'].includes(state.phase)) return;
  const y = VIEW.h - 30;
  plate(ctx, 18, y - 19, 560, 38, 'rgba(28,24,64,0.88)', 'rgba(255,201,60,0.55)', 19);
  text(ctx, state.message, 38, y + 1, { size: 15.5, color: '#fff6e8', weight: 600 });
}

// ---- top bar ------------------------------------------------------------

function drawTopBar(ctx, state) {
  ctx.fillStyle = gradBar(ctx);
  ctx.fillRect(0, 0, VIEW.w, VIEW.top);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, VIEW.top - 3, VIEW.w, 3);
  text(ctx, 'GILDED TIDE', 22, 21, { size: 25, color: GOLD, weight: 900 });
  text(ctx, 'the sunset fishing ledger', 23, 42, { size: 12.5, color: '#cfd6ff', weight: 600 });
  const spot = SPOT_BY_ID[state.spot];
  const time = TIME_BY_ID[state.time];
  text(ctx, `Day ${state.day} · ${spot.name}`, 470, 21, { size: 19, color: '#ffffff', weight: 700, align: 'center' });
  text(ctx, `${time.icon} ${time.name} ${clockLabel(state)} · ${state.weather.name}`, 470, 42,
    { size: 13.5, color: '#cfd6ff', weight: 600, align: 'center' });
  // stat pills
  pill(ctx, 700, 10, 150, `🎣 ${state.log.length} caught`);
  pill(ctx, 862, 10, 150, `⚖ ${state.totalKg.toFixed(1)} kg`);
  pill(ctx, 1024, 10, 150, `◉ ${state.coins} coins`);
  pill(ctx, 1186 - 62, 10, 0, '');
}
function gradBar(ctx) {
  const g = ctx.createLinearGradient(0, 0, VIEW.w, 0);
  g.addColorStop(0, '#241f52');
  g.addColorStop(0.6, '#332a6e');
  g.addColorStop(1, '#241f52');
  return g;
}
function pill(ctx, x, y, w, label) {
  if (!w) return;
  plate(ctx, x, y, w, 34, 'rgba(255,246,232,0.12)', 'rgba(255,201,60,0.6)', 17);
  text(ctx, label, x + w / 2, y + 18, { size: 15.5, color: '#fff6e8', weight: 700, align: 'center' });
}

// ---- side panel ---------------------------------------------------------

function drawPanel(ctx, state) {
  const x = PANEL_X;
  const w = VIEW.w - PANEL_X;
  ctx.fillStyle = gradPanel(ctx);
  ctx.fillRect(x, VIEW.top, w, VIEW.h - VIEW.top);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, VIEW.top, 3, VIEW.h - VIEW.top);
  const px = x + 18;
  const pw = w - 36;
  let y = VIEW.top + 16;

  y = panelLog(ctx, state, px, y, pw);
  y = panelTotals(ctx, state, px, y, pw);
  y = panelTackle(ctx, state, px, y, pw);
  y = panelSpotTime(ctx, state, px, y, pw);
  y = panelQuest(ctx, state, px, y, pw);
  panelBadges(ctx, state, px, y, pw);
}

function gradPanel(ctx) {
  const g = ctx.createLinearGradient(PANEL_X, 0, VIEW.w, 0);
  g.addColorStop(0, '#2b2560');
  g.addColorStop(1, '#1d1947');
  return g;
}

function sectionTitle(ctx, label, right, x, y, w) {
  text(ctx, label, x, y, { size: 14.5, color: GOLD, weight: 800 });
  if (right) text(ctx, right, x + w, y, { size: 13, color: '#cfd6ff', weight: 700, align: 'right' });
  return y + 12;
}

function panelLog(ctx, state, x, y, w) {
  y = sectionTitle(ctx, '📖 DAY LOG', `${state.log.length} fish · ${state.totalValue}◉`, x, y + 8, w);
  plate(ctx, x, y, w, 148, 'rgba(255,246,232,0.07)', 'rgba(255,201,60,0.35)', 12);
  if (!state.log.length) {
    text(ctx, 'No catches yet — the page is blank,', x + 16, y + 34, { size: 14.5, color: '#cfd6ff' });
    text(ctx, 'the water is not. Cast!', x + 16, y + 58, { size: 14.5, color: '#cfd6ff' });
    // ghost rows
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, x + 14, y + 82 + i * 22, w - 28, 13, 6); ctx.fill();
    }
  } else {
    state.log.slice(0, 5).forEach((e, i) => {
      const sp = SPECIES_BY_ID[e.speciesId];
      const ry = y + 16 + i * 27;
      drawFish(ctx, sp, x + 40, ry + 2, 32, 1, 0);
      text(ctx, sp.name, x + 78, ry, { size: 14.5, color: '#ffffff', weight: 700 });
      text(ctx, '★'.repeat(RARITY[e.rarity].stars), x + 78, ry + 15,
        { size: 10.5, color: RARITY[e.rarity].color, weight: 700 });
      text(ctx, `${e.kg.toFixed(2)} kg`, x + w - 74, ry + 2, { size: 14, color: '#cfd6ff', weight: 700, align: 'right' });
      text(ctx, `${e.value}◉`, x + w - 14, ry + 2, { size: 15, color: GOLD, weight: 800, align: 'right' });
    });
  }
  return y + 160;
}

function panelTotals(ctx, state, x, y, w) {
  const boxes = [
    ['CAUGHT', String(state.log.length), '🎣'],
    ['WEIGHT', `${state.totalKg.toFixed(1)} kg`, '⚖'],
    ['DAY VALUE', `${state.totalValue}◉`, '◉'],
  ];
  const bw = (w - 16) / 3;
  boxes.forEach(([label, value, icon], i) => {
    const bx = x + i * (bw + 8);
    plate(ctx, bx, y, bw, 58, 'rgba(255,246,232,0.09)', 'rgba(255,201,60,0.4)', 12);
    text(ctx, `${icon} ${label}`, bx + bw / 2, y + 15, { size: 11, color: '#cfd6ff', weight: 800, align: 'center' });
    text(ctx, value, bx + bw / 2, y + 39, { size: 20, color: '#ffffff', weight: 900, align: 'center' });
  });
  return y + 70;
}

function panelTackle(ctx, state, x, y, w) {
  y = sectionTitle(ctx, '🧰 TACKLE', 'S = shop', x, y + 6, w);
  const rows = [
    ['Rod', rodOf(state).name, rodOf(state).blurb],
    ['Lure', lureOf(state).name, lureOf(state).blurb],
    ['Bait', `${baitOf(state).name} ×${state.baitStock[state.bait] ?? 0}`, 'B cycles bait'],
  ];
  plate(ctx, x, y, w, 96, 'rgba(255,246,232,0.07)', 'rgba(255,201,60,0.35)', 12);
  rows.forEach(([kind, name, note], i) => {
    const ry = y + 18 + i * 30;
    text(ctx, kind.toUpperCase(), x + 14, ry, { size: 11, color: GOLD, weight: 800 });
    text(ctx, name, x + 66, ry, { size: 15, color: '#ffffff', weight: 700 });
    text(ctx, note, x + w - 14, ry, { size: 11.5, color: '#aab4e8', weight: 600, align: 'right' });
  });
  return y + 108;
}

function panelSpotTime(ctx, state, x, y, w) {
  y = sectionTitle(ctx, '📍 SPOT · TIME', '1–4 · T', x, y + 6, w);
  const chipW = (w - 12) / 4;
  SPOTS.forEach((s, i) => {
    const cx = x + i * (chipW + 4);
    const active = state.spot === s.id;
    plate(ctx, cx, y, chipW, 44, active ? GOLD : 'rgba(255,246,232,0.09)',
      active ? '#fff3c4' : 'rgba(255,201,60,0.35)', 10);
    text(ctx, s.icon, cx + chipW / 2, y + 14, { size: 15, color: active ? INK : '#ffd98a', weight: 800, align: 'center' });
    text(ctx, s.name.split(' ')[0], cx + chipW / 2, y + 32,
      { size: 11.5, color: active ? INK : '#ffffff', weight: 800, align: 'center' });
  });
  TIMES.forEach((t, i) => {
    const cx = x + i * (chipW + 4);
    const active = state.time === t.id;
    plate(ctx, cx, y + 50, chipW, 34, active ? '#ff8a5c' : 'rgba(255,246,232,0.09)',
      active ? '#ffd98a' : 'rgba(255,201,60,0.35)', 10);
    text(ctx, `${t.icon} ${t.name}`, cx + chipW / 2, y + 68,
      { size: 12, color: active ? '#3a1c10' : '#ffffff', weight: 800, align: 'center' });
  });
  return y + 96;
}

function panelQuest(ctx, state, x, y, w) {
  const next = QUESTS.find((q) => !state.questsDone.has(q.id));
  y = sectionTitle(ctx, '🏆 QUESTS', `${state.questsDone.size}/${QUESTS.length} done`, x, y + 6, w);
  plate(ctx, x, y, w, 62, 'rgba(255,246,232,0.07)', 'rgba(255,201,60,0.35)', 12);
  if (next) {
    const prog = Math.min(next.goal, questProgress(state, next));
    text(ctx, next.name, x + 14, y + 17, { size: 15, color: '#ffffff', weight: 700 });
    text(ctx, `+${next.reward}◉`, x + w - 14, y + 17, { size: 14, color: GOLD, weight: 800, align: 'right' });
    bar(ctx, x + 14, y + 34, w - 92, 14, prog / next.goal, '#5fd68a', '');
    text(ctx, `${prog} / ${next.goal}`, x + w - 14, y + 42, { size: 13.5, color: '#cfd6ff', weight: 700, align: 'right' });
  } else {
    text(ctx, 'Every quest inked. The cove applauds.', x + 14, y + 30, { size: 14.5, color: '#8ff0b3', weight: 700 });
  }
  return y + 74;
}

function panelBadges(ctx, state, x, y, w) {
  y = sectionTitle(ctx, '🎖 BADGES', `${state.badges.size}/${BADGES.length}`, x, y + 6, w);
  const bw = (w - 10) / 3;
  BADGES.forEach((b, i) => {
    const bx = x + (i % 3) * (bw + 5);
    const by = y + Math.floor(i / 3) * 40;
    const got = state.badges.has(b.id);
    plate(ctx, bx, by, bw, 34, got ? 'rgba(255,201,60,0.92)' : 'rgba(255,246,232,0.07)',
      got ? '#fff3c4' : 'rgba(255,201,60,0.3)', 10);
    text(ctx, `${b.icon} ${b.name}`, bx + bw / 2, by + 18,
      { size: 11, color: got ? INK : '#8b94c9', weight: 800, align: 'center' });
  });
  text(ctx, 'SPACE cast/strike/reel · 1–4 spot · T time', x + w / 2, y + 96,
    { size: 12, color: '#aab4e8', weight: 600, align: 'center' });
  text(ctx, 'B bait · S shop · Enter end day · M mute', x + w / 2, y + 114,
    { size: 12, color: '#aab4e8', weight: 600, align: 'center' });
}

// ---- overlays -----------------------------------------------------------

function dimScene(ctx) {
  ctx.fillStyle = 'rgba(16,12,44,0.62)';
  ctx.fillRect(0, VIEW.top, VIEW.sceneW, VIEW.h - VIEW.top);
}

function drawShop(ctx, state) {
  dimScene(ctx);
  const x = 74, y = 104, w = 752, h = 622;
  plate(ctx, x, y, w, h, '#fff6e8', GOLD, 20);
  text(ctx, '🧰 The Tackle Stall', x + 30, y + 38, { size: 30, color: INK, weight: 900 });
  text(ctx, 'Gear that changes the cast — rods reach, lures glint, bait convinces.',
    x + 30, y + 68, { size: 15, color: '#6b639e', weight: 600 });
  plate(ctx, x + w - 196, y + 20, 166, 42, '#241f52', GOLD, 21);
  text(ctx, `◉ ${state.coins} coins`, x + w - 113, y + 42, { size: 18, color: GOLD, weight: 900, align: 'center' });
  text(ctx, `Day's catch worth ${state.totalValue}◉ — sold at day's end (Enter)`,
    x + 30, y + 94, { size: 14, color: '#6b639e', weight: 700 });

  const sections = [
    ['rods', 'RODS — reach & forgiveness', RODS],
    ['lures', 'LURES — rarity tilt', LURES],
    ['bait', 'BAIT — bite & strike window (×5)', BAITS],
  ];
  let sy = y + 116;
  for (const [kind, label, items] of sections) {
    text(ctx, label, x + 30, sy + 12, { size: 14, color: '#b85c1e', weight: 900 });
    sy += 24;
    const cw = (w - 60 - 18) / 4;
    items.forEach((item, i) => {
      const cx = x + 30 + i * (cw + 6);
      const owned = kind === 'rods' ? state.ownedRods.includes(item.id)
        : kind === 'lures' ? state.ownedLures.includes(item.id) : false;
      const equipped = (kind === 'rods' && state.rod === item.id)
        || (kind === 'lures' && state.lure === item.id)
        || (kind === 'bait' && state.bait === item.id);
      const price = kind === 'bait' ? item.price * 5 : item.price;
      const afford = state.coins >= price;
      plate(ctx, cx, sy, cw, 104, equipped ? '#ffe9a8' : '#ffffff',
        equipped ? '#e09f1f' : '#d9d2f2', 14);
      text(ctx, item.icon, cx + cw / 2, sy + 24, { size: 22, color: '#b85c1e', weight: 900, align: 'center' });
      wrapName(ctx, item.name, cx + cw / 2, sy + 48, cw - 12);
      text(ctx, equipped ? 'EQUIPPED' : owned ? 'owned — click' : `${price}◉`,
        cx + cw / 2, sy + 88, {
          size: 14, weight: 900, align: 'center',
          color: equipped ? '#b85c1e' : afford || owned ? '#2e7d4f' : '#c0392b',
        });
      if (kind === 'bait') {
        text(ctx, `stock ×${state.baitStock[item.id] ?? 0}`, cx + cw / 2, sy + 72,
          { size: 12, color: '#6b639e', weight: 700, align: 'center' });
      }
    });
    sy += 118;
  }
  text(ctx, 'Click to buy/equip · S or Esc to close · Enter ends the day and sells the catch',
    x + w / 2, y + h - 24, { size: 14, color: '#6b639e', weight: 700, align: 'center' });
}

function wrapName(ctx, name, cx, y, maxW) {
  ctx.font = '700 14.5px Georgia, serif';
  if (ctx.measureText(name).width <= maxW) {
    text(ctx, name, cx, y, { size: 14.5, color: INK, weight: 700, align: 'center' });
    return;
  }
  const words = name.split(' ');
  const mid = Math.ceil(words.length / 2);
  text(ctx, words.slice(0, mid).join(' '), cx, y - 8, { size: 14, color: INK, weight: 700, align: 'center' });
  text(ctx, words.slice(mid).join(' '), cx, y + 9, { size: 14, color: INK, weight: 700, align: 'center' });
}

export const SHOP_LAYOUT = { x: 74, y: 104, w: 752, sectionsY: [244, 386, 528], cardH: 104 };
export function shopHit(state, mx, my) {
  const { x, w, sectionsY, cardH } = SHOP_LAYOUT;
  const kinds = [['rods', RODS], ['lures', LURES], ['bait', BAITS]];
  const cw = (w - 60 - 18) / 4;
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < 4; i++) {
      const cx = x + 30 + i * (cw + 6);
      if (mx >= cx && mx <= cx + cw && my >= sectionsY[s] && my <= sectionsY[s] + cardH) {
        return { kind: kinds[s][0], id: kinds[s][1][i].id };
      }
    }
  }
  void state;
  return null;
}

function drawLanded(ctx, state) {
  const f = state.landed;
  if (!f) return;
  dimScene(ctx);
  const x = 190, y = 150, w = 520, h = 440;
  const rarity = RARITY[f.rarity];
  plate(ctx, x, y, w, h, '#fff6e8', rarity.color, 24);
  text(ctx, f.isNew ? '✦ NEW SPECIES FOR THE LEDGER ✦' : 'CAUGHT!', x + w / 2, y + 42,
    { size: 17, color: '#b85c1e', weight: 900, align: 'center' });
  // sunburst behind the fish
  ctx.save();
  ctx.translate(x + w / 2, y + 178);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = i % 2 ? 'rgba(255,201,60,0.35)' : 'rgba(255,154,92,0.3)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(190, -26); ctx.lineTo(190, 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawFish(ctx, f.species, x + w / 2, y + 178, 208, 1, Math.sin(state.t * 4) * 0.22);
  text(ctx, f.species.name, x + w / 2, y + 292, { size: 36, color: INK, weight: 900, align: 'center' });
  text(ctx, `${'★'.repeat(rarity.stars)} ${rarity.name}`, x + w / 2, y + 324,
    { size: 17, color: rarity.color === '#b8c7d9' ? '#7d8aa0' : rarity.color, weight: 900, align: 'center' });
  text(ctx, `“${f.species.note}”`, x + w / 2, y + 350, { size: 15, color: '#6b639e', weight: 600, align: 'center' });
  const stats = [[`${f.kg.toFixed(2)} kg`, 'WEIGHT'], [`${f.value}◉`, 'VALUE'], [`#${state.log.length}`, 'TODAY']];
  stats.forEach(([v, label], i) => {
    const bx = x + 44 + i * 148;
    plate(ctx, bx, y + 368, 136, 54, '#241f52', GOLD, 14);
    text(ctx, v, bx + 68, y + 388, { size: 20, color: '#ffffff', weight: 900, align: 'center' });
    text(ctx, label, bx + 68, y + 408, { size: 11, color: GOLD, weight: 800, align: 'center' });
  });
}

function drawSummary(ctx, state) {
  const s = state.summary;
  if (!s) return;
  dimScene(ctx);
  const x = 190, y = 140, w = 520, h = 470;
  plate(ctx, x, y, w, h, '#fff6e8', GOLD, 24);
  text(ctx, `📖 Day ${s.day} — the ledger closes`, x + w / 2, y + 48,
    { size: 28, color: INK, weight: 900, align: 'center' });
  const rows = [
    ['Fish caught', String(s.catches)],
    ['Species inked', `${s.species} / 14`],
    ['Total weight', `${s.kg.toFixed(2)} kg`],
    ['Heaviest', `${s.bestKg.toFixed(2)} kg`],
    ['Quests done', `${s.quests} / ${QUESTS.length}`],
    ['Catch sold for', `${s.value}◉`],
    ['Coins in purse', `${s.coins}◉`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 104 + i * 42;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,201,60,0.16)'; roundRect(ctx, x + 36, ry - 17, w - 72, 36, 10); ctx.fill(); }
    text(ctx, label, x + 56, ry + 2, { size: 17, color: '#6b639e', weight: 700 });
    text(ctx, value, x + w - 56, ry + 2, { size: 19, color: INK, weight: 900, align: 'right' });
  });
  plate(ctx, x + w / 2 - 150, y + h - 66, 300, 46, '#e4572e', '#ffd98a', 23);
  text(ctx, 'SPACE — a new dawn', x + w / 2, y + h - 42, { size: 18, color: '#ffffff', weight: 900, align: 'center' });
}

function drawTitle(ctx, state) {
  dimScene(ctx);
  const x = 150, y = 128, w = 600, h = 500;
  plate(ctx, x, y, w, h, 'rgba(28,24,64,0.96)', GOLD, 26);
  text(ctx, 'GILDED TIDE', x + w / 2, y + 66, { size: 54, color: GOLD, weight: 900, align: 'center' });
  text(ctx, 'the sunset fishing ledger', x + w / 2, y + 106, { size: 19, color: '#cfd6ff', weight: 600, align: 'center' });
  drawFish(ctx, SPECIES_BY_ID.gilded_arowana, x + w / 2, y + 196, 280, 1, Math.sin(state.t * 3) * 0.2);
  const lines = [
    'Hold SPACE to charge, release to cast.',
    'A nibble lies — strike only when the bobber plunges!',
    'Reel with SPACE, ease off on the surge, mind the line.',
    'Four spots, four lights, fourteen species, one ledger.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 292 + i * 32, { size: 17, color: '#fff6e8', weight: 600, align: 'center' });
  });
  plate(ctx, x + w / 2 - 170, y + h - 84, 340, 52, '#e4572e', '#ffd98a', 26);
  text(ctx, '🎣 SPACE — cast the first line', x + w / 2, y + h - 57,
    { size: 19, color: '#ffffff', weight: 900, align: 'center' });
}

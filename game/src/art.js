// art.js — every painted thing: sky and water moods per time of day,
// islands and the lighthouse, the dock and its props, the angler, and
// fourteen fish drawn from their species shapes so each reads as itself.

export const VIEW = { w: 1280, h: 800, sceneW: 900, top: 54, horizon: 318 };

const SKIES = {
  dawn:  { top: '#7a5ba6', mid: '#ff8a6b', low: '#ffd98a', sun: '#fff3b0', sunY: 268, water: ['#3a8fb7', '#17557c'], glow: 'rgba(255,190,90,0.55)' },
  noon:  { top: '#2fa8e0', mid: '#7fd4f7', low: '#d8f7ff', sun: '#fffbe0', sunY: 118, water: ['#22b8cf', '#0b6e8c'], glow: 'rgba(255,255,220,0.4)' },
  dusk:  { top: '#2e2a63', mid: '#b84a6e', low: '#ff9a5c', sun: '#ffb35c', sunY: 282, water: ['#2e6da8', '#123a63'], glow: 'rgba(255,140,70,0.6)' },
  night: { top: '#0b1030', mid: '#1d2a5e', low: '#3b4a8a', sun: '#f4f1ff', sunY: 112, water: ['#1d4a7d', '#0a2547'], glow: 'rgba(200,210,255,0.35)' },
};

export function skyOf(time) { return SKIES[time] ?? SKIES.dusk; }

function grad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function plate(ctx, x, y, w, h, fill, stroke, r = 12) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
}

export function text(ctx, str, x, y, { size = 15, color = '#fff', weight = 600, align = 'left', font = 'Georgia, serif' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---- sky, sea, land -----------------------------------------------------

export function drawScene(ctx, state) {
  const { sceneW, top, horizon } = VIEW;
  const sky = skyOf(state.time);
  const t = state.t;

  ctx.fillStyle = grad(ctx, 0, top, sceneW, horizon - top, [[0, sky.top], [0.55, sky.mid], [1, sky.low]]);
  ctx.fillRect(0, top, sceneW, horizon - top);

  if (state.time === 'night') drawStars(ctx, t);
  drawSunMoon(ctx, state, sky);
  drawClouds(ctx, state);
  if (state.time !== 'night') drawBirds(ctx, t);
  drawIslands(ctx, state, sky);

  // water
  ctx.fillStyle = grad(ctx, 0, horizon, sceneW, 800 - horizon, [[0, sky.water[0]], [1, sky.water[1]]]);
  ctx.fillRect(0, horizon, sceneW, 800 - horizon);
  drawSunPath(ctx, state, sky);
  drawWaves(ctx, state);
  drawUnderwater(ctx, state);
  if (state.spot === 'lily') drawLilies(ctx, state);
  if (state.spot === 'reef') drawReef(ctx, state);
  if (state.spot === 'deep') drawDeepGlow(ctx, state);
  drawDock(ctx, state);
}

function drawStars(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173.3) % VIEW.sceneW;
    const y = VIEW.top + ((i * 97.7) % 210);
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.globalAlpha = 0.35 + tw * 0.6;
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSunMoon(ctx, state, sky) {
  const x = 660;
  const y = sky.sunY;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 150);
  glow.addColorStop(0, sky.glow);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 160, y - 160, 320, 320);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(x, y, state.time === 'night' ? 30 : 38, 0, Math.PI * 2); ctx.fill();
  if (state.time === 'night') {
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(x + 16, y - 8, 26, 0, Math.PI * 2); ctx.fill();
  }
}

function drawClouds(ctx, state) {
  const dark = state.time === 'night' || state.time === 'dusk';
  const base = dark ? 'rgba(122,92,152,0.82)' : 'rgba(255,255,255,0.88)';
  const shade = dark ? 'rgba(88,64,128,0.85)' : 'rgba(255,205,190,0.85)';
  const clouds = [[130, 118, 1.1], [400, 92, 0.8], [770, 140, 1.25], [560, 170, 0.65], [240, 190, 0.7]];
  for (const [cx, cy, s] of clouds) {
    const drift = Math.sin(state.t * 0.05 + cx) * 8;
    ctx.fillStyle = shade;
    blob(ctx, cx + drift, cy + 9 * s, s);
    ctx.fillStyle = base;
    blob(ctx, cx + drift, cy, s);
  }
}
function blob(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 62 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * s, y + 6 * s, 40 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 42 * s, y + 5 * s, 44 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * s, y - 13 * s, 38 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBirds(ctx, t) {
  ctx.strokeStyle = 'rgba(40,35,70,0.75)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 105 + Math.sin(t * 0.4 + i * 2) * 14;
    const y = 120 + (i % 3) * 34 + Math.cos(t * 0.7 + i) * 5;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 5, x, y);
    ctx.quadraticCurveTo(x + 4, y - 5, x + 11, y + flap);
    ctx.stroke();
  }
}

function drawIslands(ctx, state, sky) {
  const { horizon } = VIEW;
  const far = state.time === 'night' ? '#232c5e' : '#7a5f9e';
  const near = state.time === 'night' ? '#18204a' : '#4a4478';
  // far ridge
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.quadraticCurveTo(150, horizon - 74, 330, horizon - 26);
  ctx.quadraticCurveTo(520, horizon - 92, 700, horizon - 34);
  ctx.quadraticCurveTo(820, horizon - 66, 900, horizon - 20);
  ctx.lineTo(900, horizon);
  ctx.closePath(); ctx.fill();
  // near island with lighthouse, right
  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(690, horizon);
  ctx.quadraticCurveTo(770, horizon - 58, 850, horizon - 30);
  ctx.quadraticCurveTo(890, horizon - 16, 900, horizon);
  ctx.closePath(); ctx.fill();
  drawLighthouse(ctx, 812, horizon - 34, state);
  // left headland with pines
  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.quadraticCurveTo(70, horizon - 52, 170, horizon - 18);
  ctx.quadraticCurveTo(220, horizon - 6, 250, horizon);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) pine(ctx, 26 + i * 26, horizon - 14 - Math.sin(i * 2.1) * 16, 0.8 + (i % 3) * 0.22, near);
  void sky;
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2 * s, y - 8 * s, 4 * s, 10 * s);
  for (let i = 0; i < 3; i++) {
    const w = (20 - i * 5) * s;
    const yy = y - 8 * s - i * 13 * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy);
    ctx.lineTo(x + w / 2, yy);
    ctx.lineTo(x, yy - 20 * s);
    ctx.closePath(); ctx.fill();
  }
}

function drawLighthouse(ctx, x, baseY, state) {
  const lit = state.time === 'night' || state.time === 'dusk';
  if (lit) {
    const sweep = Math.sin(state.t * 0.55) * 0.5;
    ctx.save();
    ctx.translate(x, baseY - 62);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -260, 0);
    beam.addColorStop(0, 'rgba(255,240,170,0.5)');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-270, -34); ctx.lineTo(-270, 40);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // tower stripes
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#e4572e' : '#fff6ec';
    const w = 24 - i * 2.4;
    ctx.fillRect(x - w / 2, baseY - 16 - i * 15, w, 15);
  }
  ctx.fillStyle = '#2b2b4a';
  ctx.fillRect(x - 10, baseY - 84, 20, 10);
  ctx.beginPath();
  ctx.moveTo(x - 13, baseY - 84); ctx.lineTo(x + 13, baseY - 84); ctx.lineTo(x, baseY - 100);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#ffe98a' : '#bfe3f2';
  ctx.fillRect(x - 6, baseY - 80, 12, 9);
}

function drawSunPath(ctx, state, sky) {
  const { horizon } = VIEW;
  ctx.save();
  ctx.globalAlpha = state.time === 'noon' ? 0.22 : 0.34;
  for (let i = 0; i < 46; i++) {
    const y = horizon + 8 + i * 10.4;
    const spread = 26 + i * 2.6;
    const w = spread * (0.45 + 0.55 * Math.abs(Math.sin(i * 12.9898 + Math.floor(state.t * 2.4))));
    const x = 660 + Math.sin(i * 7.3 + state.t * 1.6) * (10 + i * 0.7);
    ctx.fillStyle = sky.sun;
    roundRect(ctx, x - w / 2, y, w, 3.4, 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWaves(ctx, state) {
  const { horizon } = VIEW;
  ctx.lineCap = 'round';
  for (let row = 0; row < 9; row++) {
    const y = horizon + 26 + row * 54;
    const alpha = 0.1 + row * 0.035;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 2 + row * 0.35;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 157 + row * 61 + state.t * (14 + row * 3)) % 980) - 40;
      const len = 34 + row * 9;
      ctx.beginPath();
      ctx.moveTo(x, y + Math.sin(state.t * 1.8 + i + row) * 2.5);
      ctx.quadraticCurveTo(x + len / 2, y - 5 - row, x + len, y);
      ctx.stroke();
    }
  }
  if (state.weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(210,235,255,0.5)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 70; i++) {
      const x = (i * 131 + state.t * 260) % 920;
      const y = VIEW.top + ((i * 89 + state.t * 420) % 700);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); ctx.stroke();
    }
  }
}

function drawUnderwater(ctx, state) {
  // soft god-rays and the silhouettes of fish going about their business
  ctx.save();
  ctx.globalAlpha = state.time === 'night' ? 0.04 : 0.06;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    const x = 380 + i * 115 + Math.sin(state.t * 0.3 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.horizon);
    ctx.lineTo(x + 44, VIEW.horizon);
    ctx.lineTo(x + 110, 800);
    ctx.lineTo(x + 10, 800);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  for (const s of state.swimmers) {
    const bob = Math.sin(state.t * 1.6 + s.phase) * 6;
    ctx.save();
    ctx.globalAlpha = 0.5;
    drawFish(ctx, s.species, s.x, s.y + bob, 54 * s.scale, s.dir, Math.sin(state.t * 5 + s.phase) * 0.16);
    ctx.restore();
  }
  // rising bubbles
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 16; i++) {
    const x = 400 + ((i * 83) % 470);
    const y = 790 - ((state.t * (16 + i * 2) + i * 67) % 380);
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawLilies(ctx, state) {
  const pads = [[470, 520, 44], [590, 612, 56], [720, 540, 40], [820, 660, 52], [520, 706, 48], [670, 452, 34]];
  for (const [x, y, r] of pads) {
    const bob = Math.sin(state.t * 1.4 + x) * 2;
    ctx.fillStyle = '#2e8b57';
    ctx.beginPath();
    ctx.ellipse(x, y + bob, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3cb371';
    ctx.beginPath(); ctx.ellipse(x - r * 0.2, y + bob - 2, r * 0.62, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  // lotus blooms
  for (const [x, y] of [[596, 600], [826, 648], [476, 508]]) {
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = i === 0 ? '#ffd6e7' : '#ff9ec4';
      ctx.beginPath();
      ctx.ellipse(x + i * 8, y - Math.abs(i) * -2 - 6, 7, 12, i * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath(); ctx.arc(x, y - 4, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  drawReeds(ctx, state, 356);
}

function drawReeds(ctx, state, baseX) {
  ctx.strokeStyle = '#2f7d4f';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = baseX + i * 13;
    const sway = Math.sin(state.t * 1.3 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x, 700);
    ctx.quadraticCurveTo(x + sway * 0.4, 600, x + sway, 512 - (i % 4) * 22);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#8a5a33';
      roundRect(ctx, x + sway - 4, 492 - (i % 4) * 22, 8, 30, 4);
      ctx.fill();
    }
  }
}

function drawReef(ctx, state) {
  const corals = [[440, 760, '#ff6b9d'], [560, 782, '#ff8a5c'], [700, 758, '#c77dff'], [820, 786, '#ff5d73'], [640, 792, '#ffb340']];
  for (const [x, y, color] of corals) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + b * 16, y - 34, x + b * 26 + Math.sin(state.t + b) * 3, y - 58 - Math.abs(b) * -8);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x + b * 26, y - 58 + Math.abs(b) * 8, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // starfish + shells on the sand bar
  ctx.fillStyle = '#f2d492';
  ctx.beginPath(); ctx.ellipse(640, 806, 330, 42, 0, Math.PI, Math.PI * 2); ctx.fill();
  star(ctx, 500, 772, 13, '#ff8a5c');
  star(ctx, 770, 780, 11, '#c77dff');
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function drawDeepGlow(ctx, state) {
  for (let i = 0; i < 22; i++) {
    const x = 400 + ((i * 97) % 480);
    const y = 520 + ((i * 61 + Math.sin(state.t + i) * 14) % 250);
    const pulse = 0.5 + 0.5 * Math.sin(state.t * 2.2 + i * 1.7);
    ctx.fillStyle = `rgba(120,240,255,${0.25 + pulse * 0.55})`;
    ctx.beginPath(); ctx.arc(x, y, 2.6 + pulse * 2, 0, Math.PI * 2); ctx.fill();
  }
  // jellyfish drifting
  for (const [x, y, s] of [[560, 520, 1], [760, 600, 0.75]]) {
    const bob = Math.sin(state.t * 0.9 + x) * 9;
    ctx.fillStyle = 'rgba(255,170,220,0.75)';
    ctx.beginPath(); ctx.ellipse(x, y + bob, 26 * s, 19 * s, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,170,220,0.65)';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 9 * s, y + bob);
      ctx.quadraticCurveTo(x + i * 12 * s + Math.sin(state.t * 2 + i) * 5, y + bob + 30 * s, x + i * 9 * s, y + bob + 54 * s);
      ctx.stroke();
    }
  }
}

// ---- dock, props, angler ------------------------------------------------

export const ANGLER = { x: 208, feetY: 572, handX: 252, handY: 452 };

function drawDock(ctx, state) {
  const deckY = ANGLER.feetY;
  // posts into the water
  ctx.fillStyle = '#5d4030';
  for (const px of [36, 150, 262, 338]) {
    ctx.fillRect(px, deckY, 17, 150);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(px, deckY + 62, 17, 7);
    ctx.fillStyle = '#5d4030';
  }
  // planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#9a6a45' : '#a97a50';
    ctx.fillRect(0, deckY + i * 3.4, 368 - i * 4, 3.4);
  }
  ctx.fillStyle = '#7d5638';
  ctx.fillRect(0, deckY + 30, 340, 12);
  ctx.strokeStyle = 'rgba(70,45,28,0.55)';
  ctx.lineWidth = 1.6;
  for (let x = 24; x < 360; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x - 6, deckY + 30); ctx.stroke();
  }
  // lantern posts with warm globes
  for (const px of [52, 330]) {
    ctx.fillStyle = '#4a3527';
    ctx.fillRect(px - 3, deckY - 118, 7, 118);
    const lit = state.time !== 'noon';
    if (lit) {
      const g = ctx.createRadialGradient(px, deckY - 128, 4, px, deckY - 128, 52);
      g.addColorStop(0, 'rgba(255,205,110,0.75)');
      g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - 54, deckY - 182, 108, 108);
    }
    ctx.fillStyle = lit ? '#ffd98a' : '#cfe8f2';
    roundRect(ctx, px - 11, deckY - 142, 22, 28, 7); ctx.fill();
    ctx.strokeStyle = '#4a3527'; ctx.lineWidth = 2.4;
    roundRect(ctx, px - 11, deckY - 142, 22, 28, 7); ctx.stroke();
    ctx.fillStyle = '#2b2b4a';
    ctx.beginPath();
    ctx.moveTo(px - 15, deckY - 142); ctx.lineTo(px + 15, deckY - 142); ctx.lineTo(px, deckY - 156);
    ctx.closePath(); ctx.fill();
  }
  drawProps(ctx, state, deckY);
}

function drawProps(ctx, state, deckY) {
  // crates with today's catch peeking out
  crate(ctx, 76, deckY - 44, 62, 44);
  crate(ctx, 92, deckY - 82, 52, 40);
  // bucket
  ctx.fillStyle = '#c73e2e';
  ctx.beginPath();
  ctx.moveTo(292, deckY - 40); ctx.lineTo(338, deckY - 40);
  ctx.lineTo(332, deckY); ctx.lineTo(298, deckY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(290, deckY - 46, 50, 9);
  if (state.log.length) {
    const last = state.log[0];
    ctx.save();
    ctx.translate(315, deckY - 52);
    ctx.rotate(-0.5);
    drawFish(ctx, fishById(last.speciesId), 0, 0, 46, 1, 0.1);
    ctx.restore();
  }
  // coiled rope + tackle box
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(160, deckY - 6 - i * 5, 30 - i * 6, 9 - i * 1.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#2e7d6b';
  roundRect(ctx, 116, deckY - 34, 56, 34, 6); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(116, deckY - 24, 56, 6);
  ctx.fillRect(138, deckY - 30, 12, 12);
  // bunting between the lantern posts
  const y0 = deckY - 138;
  ctx.strokeStyle = 'rgba(60,45,80,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, y0);
  ctx.quadraticCurveTo(191, y0 + 42, 330, y0);
  ctx.stroke();
  const flagColors = ['#ff5d73', '#ffc93c', '#4db8ff', '#5fd68a', '#c77dff', '#ff8a5c'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 52 + (330 - 52) * t;
    const y = y0 + Math.sin(t * Math.PI) * 30;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 22);
    ctx.closePath(); ctx.fill();
  }
}

function crate(ctx, x, y, w, h) {
  ctx.fillStyle = '#b07f4f';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#7d5638';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
  ctx.stroke();
}

let speciesCache = null;
function fishById(id) {
  if (!speciesCache) {
    // filled by render.js to avoid a circular import at module load
    speciesCache = {};
  }
  return speciesCache[id] ?? { colors: ['#ffb340', '#ff7a3c', '#fff3c4'], len: 0.9, depth: 0.55, tail: 'fan', pattern: 'stripes' };
}
export function registerSpecies(map) { speciesCache = map; }

// The angler: oilskin coat, scarf, sou'wester hat, boots — and a rod that
// bends harder the more tension the line is carrying.
export function drawAngler(ctx, state, rodTip) {
  const { x, feetY, handX, handY } = ANGLER;
  const lean = state.phase === 'hooked' ? Math.min(10, state.fish.tension * 0.09) : state.phase === 'charging' ? -state.power * 7 : 0;
  const bob = Math.sin(state.t * 1.8) * 1.6;
  ctx.save();
  ctx.translate(lean, bob);
  // legs + boots
  ctx.fillStyle = '#3d4a6b';
  ctx.fillRect(x - 17, feetY - 52, 15, 40);
  ctx.fillRect(x + 4, feetY - 52, 15, 40);
  ctx.fillStyle = '#2b2b4a';
  roundRect(ctx, x - 21, feetY - 15, 24, 15, 5); ctx.fill();
  roundRect(ctx, x + 1, feetY - 15, 24, 15, 5); ctx.fill();
  // oilskin coat
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath();
  ctx.moveTo(x - 27, feetY - 44);
  ctx.quadraticCurveTo(x - 30, feetY - 118, x - 14, feetY - 128);
  ctx.lineTo(x + 20, feetY - 128);
  ctx.quadraticCurveTo(x + 32, feetY - 110, x + 27, feetY - 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d98a26';
  ctx.fillRect(x - 27, feetY - 62, 54, 8);
  ctx.fillStyle = '#fff3c4';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + 3, feetY - 112 + i * 22, 3.4, 0, Math.PI * 2); ctx.fill(); }
  // pocket + satchel
  ctx.fillStyle = '#c73e2e';
  roundRect(ctx, x - 34, feetY - 88, 26, 32, 6); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 34, feetY - 80, 26, 6);
  // scarf
  ctx.fillStyle = '#e4572e';
  roundRect(ctx, x - 15, feetY - 140, 36, 15, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 128);
  ctx.quadraticCurveTo(x - 30 + Math.sin(state.t * 3) * 4, feetY - 104, x - 18, feetY - 88);
  ctx.lineTo(x - 4, feetY - 96);
  ctx.quadraticCurveTo(x - 8, feetY - 112, x - 2, feetY - 128);
  ctx.closePath(); ctx.fill();
  // head
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(x + 3, feetY - 152, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4030';
  ctx.beginPath(); ctx.arc(x + 3, feetY - 144, 15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill(); // beard
  ctx.fillStyle = '#2b2b4a';
  ctx.beginPath(); ctx.arc(x + 11, feetY - 156, 2.6, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.strokeStyle = '#a86a4a';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x + 9, feetY - 146, 6, 0.2, 1.5); ctx.stroke(); // smile
  // sou'wester hat
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(x + 2, feetY - 166, 30, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 2, feetY - 172, 19, 13, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 17, feetY - 170, 38, 5);
  // arms to the rod grip
  ctx.strokeStyle = '#f2a93b';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 16, feetY - 116);
  ctx.quadraticCurveTo(x + 38, feetY - 104, handX - x + x - 6, handY + 8 - bob);
  ctx.stroke();
  ctx.strokeStyle = '#d98a26';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 12, feetY - 104);
  ctx.quadraticCurveTo(x + 30, feetY - 84, handX - 22, handY + 26 - bob);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(handX - 6, handY + 8 - bob, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(handX - 22, handY + 26 - bob, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // rod, bent by tension / charge
  const bend = state.phase === 'hooked'
    ? 26 + state.fish.tension * 0.85
    : state.phase === 'charging' ? -30 - state.power * 46 : 12;
  const gripX = handX - 16;
  const gripY = handY + 30;
  const tipX = rodTip.x;
  const tipY = rodTip.y;
  const midX = (gripX + tipX) / 2;
  const midY = (gripY + tipY) / 2 + bend * 0.55;
  ctx.strokeStyle = '#6b4632';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 14);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#a97a50';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#2b2b4a';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 5.5, 0, Math.PI * 2); ctx.fill();
  if (state.reeling && state.phase === 'hooked') {
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 2.6;
    const a = state.t * 14;
    ctx.beginPath();
    ctx.moveTo(gripX + 4, gripY + 12);
    ctx.lineTo(gripX + 4 + Math.cos(a) * 15, gripY + 12 + Math.sin(a) * 15);
    ctx.stroke();
  }
  return { gripX, gripY };
}

export function rodTipFor(state) {
  if (state.phase === 'charging') return { x: 330 - state.power * 66, y: 318 - state.power * 30 };
  if (state.phase === 'hooked') return { x: 372, y: 330 + state.fish.tension * 0.35 };
  if (state.phase === 'waiting' || state.phase === 'casting') return { x: 356, y: 338 };
  return { x: 348, y: 326 };
}

// ---- fish ---------------------------------------------------------------

// Draw a fish centred at (x, y), `size` px nose-to-tail, facing `dir`
// (1 = right), tail wagging by `wag` radians.
export function drawFish(ctx, sp, x, y, size, dir = 1, wag = 0) {
  const L = size * (sp.len ?? 1);
  const D = size * 0.52 * (sp.depth ?? 0.5) * 2;
  const [body, fin, belly] = sp.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(wag * 0.35);

  // tail
  ctx.fillStyle = fin;
  const tailX = -L / 2;
  const wagY = Math.sin(wag * 6) * D * 0.16;
  ctx.beginPath();
  if (sp.tail === 'ribbon') {
    ctx.moveTo(tailX + 4, 0);
    ctx.quadraticCurveTo(tailX - L * 0.34, -D * 0.55 + wagY, tailX - L * 0.42, wagY);
    ctx.quadraticCurveTo(tailX - L * 0.34, D * 0.55 + wagY, tailX + 4, 0);
  } else if (sp.tail === 'shark') {
    ctx.moveTo(tailX + 4, 0);
    ctx.lineTo(tailX - L * 0.3, -D * 0.72 + wagY);
    ctx.lineTo(tailX - L * 0.16, wagY * 0.4);
    ctx.lineTo(tailX - L * 0.26, D * 0.5 + wagY);
  } else if (sp.tail === 'fork') {
    ctx.moveTo(tailX + 4, 0);
    ctx.lineTo(tailX - L * 0.28, -D * 0.55 + wagY);
    ctx.lineTo(tailX - L * 0.18, wagY * 0.5);
    ctx.lineTo(tailX - L * 0.28, D * 0.55 + wagY);
  } else { // fan
    ctx.moveTo(tailX + 4, 0);
    ctx.quadraticCurveTo(tailX - L * 0.3, -D * 0.6 + wagY, tailX - L * 0.3, wagY);
    ctx.quadraticCurveTo(tailX - L * 0.3, D * 0.6 + wagY, tailX + 4, 0);
  }
  ctx.closePath(); ctx.fill();

  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.16, -D * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -D * 0.86, L * 0.24, -D * 0.4);
  ctx.quadraticCurveTo(L * 0.02, -D * 0.3, -L * 0.16, -D * 0.42);
  ctx.closePath(); ctx.fill();

  // body
  const bodyPath = new Path2D();
  bodyPath.moveTo(-L / 2, 0);
  bodyPath.quadraticCurveTo(-L * 0.18, -D * 0.62, L * 0.22, -D * 0.46);
  bodyPath.quadraticCurveTo(L * 0.5, -D * 0.3, L / 2, 0);
  bodyPath.quadraticCurveTo(L * 0.5, D * 0.34, L * 0.2, D * 0.48);
  bodyPath.quadraticCurveTo(-L * 0.2, D * 0.6, -L / 2, 0);
  bodyPath.closePath();
  const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
  g.addColorStop(0, body);
  g.addColorStop(0.62, body);
  g.addColorStop(1, belly);
  ctx.fillStyle = g;
  ctx.fill(bodyPath);

  // pattern, clipped to the body
  ctx.save();
  ctx.clip(bodyPath);
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const sx = -L * 0.3 + i * L * 0.19;
      ctx.beginPath();
      ctx.ellipse(sx, 0, L * 0.045, D * 0.62, 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = belly;
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 9; i++) {
      const sx = -L * 0.36 + (i % 5) * L * 0.17;
      const sy = -D * 0.28 + Math.floor(i / 5) * D * 0.34 + (i % 2) * D * 0.12;
      ctx.beginPath(); ctx.arc(sx, sy, D * 0.075, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = fin;
    for (const [px, py, pr] of [[-0.24, -0.14, 0.2], [0.08, 0.16, 0.24], [0.3, -0.2, 0.15]]) {
      ctx.beginPath();
      ctx.ellipse(px * L, py * D, pr * L, pr * D * 1.15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = belly;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = Math.max(1.4, size * 0.02);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) {
        const sx = -L * 0.34 + i * L * 0.14 + (row % 2) * L * 0.07;
        const sy = -D * 0.26 + row * D * 0.26;
        ctx.beginPath(); ctx.arc(sx, sy, D * 0.15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  // belly sheen
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(L * 0.05, D * 0.3, L * 0.34, D * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // pectoral fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.ellipse(L * 0.14, D * 0.22, L * 0.13, D * 0.16, 0.7 + wag, 0, Math.PI * 2);
  ctx.fill();

  // signature extras
  if (sp.extra === 'whiskers') {
    ctx.strokeStyle = fin;
    ctx.lineWidth = Math.max(2, size * 0.03);
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, D * 0.1 * s);
      ctx.quadraticCurveTo(L * 0.62, D * 0.3 * s, L * 0.7, D * 0.16 * s);
      ctx.stroke();
    }
  } else if (sp.extra === 'lure') {
    ctx.strokeStyle = fin;
    ctx.lineWidth = Math.max(2, size * 0.03);
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -D * 0.42);
    ctx.quadraticCurveTo(L * 0.52, -D * 0.85, L * 0.66, -D * 0.6);
    ctx.stroke();
    const glow = ctx.createRadialGradient(L * 0.68, -D * 0.58, 1, L * 0.68, -D * 0.58, D * 0.42);
    glow.addColorStop(0, 'rgba(160,250,255,0.95)');
    glow.addColorStop(1, 'rgba(160,250,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(L * 0.68, -D * 0.58, D * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dffcff';
    ctx.beginPath(); ctx.arc(L * 0.68, -D * 0.58, D * 0.11, 0, Math.PI * 2); ctx.fill();
    // teeth
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const tx = L * 0.34 + i * L * 0.05;
      ctx.beginPath();
      ctx.moveTo(tx, D * 0.16); ctx.lineTo(tx + L * 0.03, D * 0.16); ctx.lineTo(tx + L * 0.015, D * 0.3);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.extra === 'spear') {
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.44, -D * 0.08);
    ctx.lineTo(L * 0.95, -D * 0.02);
    ctx.lineTo(L * 0.44, D * 0.08);
    ctx.closePath(); ctx.fill();
    // sail
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, -D * 0.4);
    ctx.quadraticCurveTo(L * 0.05, -D * 1.15, L * 0.3, -D * 0.38);
    ctx.closePath(); ctx.fill();
  } else if (sp.extra === 'crescent') {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-L * 0.05, -D * 0.05, D * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(L * 0.02, -D * 0.12, D * 0.17, 0, Math.PI * 2); ctx.fill();
  } else if (sp.extra === 'pearls') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + i * L * 0.16, -D * 0.34 + Math.sin(i * 1.4) * D * 0.05, D * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // gill + eye + mouth
  ctx.strokeStyle = fin;
  ctx.lineWidth = Math.max(1.6, size * 0.024);
  ctx.beginPath();
  ctx.arc(L * 0.26, 0, D * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.36, -D * 0.14, D * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2440';
  ctx.beginPath(); ctx.arc(L * 0.39, -D * 0.14, D * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.415, -D * 0.18, D * 0.028, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = fin;
  ctx.beginPath(); ctx.arc(L * 0.46, D * 0.08, D * 0.09, 0.4, 2.2); ctx.stroke();

  ctx.restore();
}

// main.js — boot, the frame loop, and sound cues on phase edges.

import { newGame, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// ?shot=cover|shop|night|landed stages a deterministic screenshot scene
// through the real game APIs (see shots.js); normal play starts at title.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = newGame(shot ? `shot-${shot}` : undefined);
if (shot) stageShot(state, shot);

const input = attachInput(canvas, state);

let last = performance.now();
let prevPhase = state.phase;
let prevBiting = false;
let prevSurge = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(state, dt);
  else state.t += dt * 0.25; // gentle idle motion behind a staged shot
  input.tick(dt);

  // sound on edges the input layer cannot see
  if (state.phase === 'waiting' && prevPhase === 'casting') sfx.plip();
  if (state.biting && !prevBiting) sfx.bite();
  if (state.phase === 'hooked' && state.fish && state.fish.surge > 0 && prevSurge <= 0) sfx.surge();
  if (state.phase === 'landed' && prevPhase === 'hooked') sfx.landed(state.landed?.rarity ?? 0);
  if (state.phase === 'idle' && prevPhase === 'hooked' && state.banner.includes('snapped')) sfx.snap();
  prevPhase = state.phase;
  prevBiting = state.biting;
  prevSurge = state.fish?.surge ?? 0;

  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

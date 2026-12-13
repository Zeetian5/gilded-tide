// input.js — keyboard and mouse, translated into world actions.
// SPACE is the whole verb of the game: charge, cast, strike, reel.

import {
  startDay, beginCharge, releaseCast, tryHook, setReeling, openShop, closeShop,
  buyItem, endDay, nextDay, setSpot, cycleTime, cycleBait,
} from './world.js';
import { SPOTS } from './species.js';
import { shopHit } from './render.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

export function attachInput(canvas, state) {
  let spaceHeld = false;
  let reelTickT = 0;

  function pressAction() {
    ensureAudio();
    switch (state.phase) {
      case 'title': startDay(state); sfx.ui(); break;
      case 'idle': beginCharge(state); break;
      case 'waiting': {
        const result = tryHook(state);
        if (result === 'hooked') sfx.hook();
        else if (result === 'scared') sfx.plip();
        break;
      }
      case 'hooked': setReeling(state, true); break;
      case 'landed': state.phase = 'idle'; state.landed = null; sfx.ui(); break;
      case 'summary': nextDay(state); sfx.quest(); break;
      default: break;
    }
  }

  function releaseAction() {
    if (state.phase === 'charging') { releaseCast(state); sfx.cast(); }
    if (state.phase === 'hooked') setReeling(state, false);
  }

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const key = ev.key.toLowerCase();
    if (key === ' ' || key === 'spacebar') {
      ev.preventDefault();
      if (!spaceHeld) { spaceHeld = true; pressAction(); }
      return;
    }
    ensureAudio();
    if (key >= '1' && key <= '4' && ['idle', 'landed'].includes(state.phase)) {
      setSpot(state, SPOTS[Number(key) - 1].id);
      sfx.ui();
    } else if (key === 't' && ['idle', 'landed'].includes(state.phase)) {
      cycleTime(state); sfx.ui();
    } else if (key === 'b' && ['idle', 'landed'].includes(state.phase)) {
      cycleBait(state); sfx.ui();
    } else if (key === 's') {
      if (state.phase === 'shop') closeShop(state); else openShop(state);
      sfx.ui();
    } else if (key === 'escape' && state.phase === 'shop') {
      closeShop(state);
    } else if (key === 'enter' && ['idle', 'landed', 'shop'].includes(state.phase)) {
      endDay(state); sfx.coin();
    } else if (key === 'm') {
      state.message = toggleMute() ? 'Sound off.' : 'Sound on.';
    }
  });

  window.addEventListener('keyup', (ev) => {
    if (ev.key === ' ' || ev.key === 'Spacebar') {
      spaceHeld = false;
      releaseAction();
    }
  });

  function canvasPos(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (canvas.width / rect.width),
      y: (ev.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (ev) => {
    const pos = canvasPos(ev);
    ensureAudio();
    if (state.phase === 'shop') {
      const hit = shopHit(state, pos.x, pos.y);
      if (hit) {
        if (buyItem(state, hit.kind, hit.id)) sfx.coin();
        else sfx.ui();
      }
      return;
    }
    if (!spaceHeld) { spaceHeld = true; pressAction(); }
  });
  window.addEventListener('pointerup', () => {
    if (spaceHeld) { spaceHeld = false; releaseAction(); }
  });

  // reel ratchet while holding during the fight; bite/surge stingers are
  // fired from main.js watching phase edges.
  return {
    tick(dt) {
      if (state.phase === 'hooked' && state.reeling) {
        reelTickT -= dt;
        if (reelTickT <= 0) { sfx.reelTick(); reelTickT = 0.09; }
      }
    },
  };
}

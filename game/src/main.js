// SUNPOST bootstrap: canvas, loop, screen routing, event->sound bridge.
// All rules live in engine.js; all drawing in render.js/ui.js.
import { W, H, GEAR_KINDS } from './config.js';
import { createGame, startDay, press, release, update, buyNext, waitAnHour } from './engine.js';
import { drawScene } from './render.js';
import { drawSelect, drawLog, drawShop, drawDayEnd, selectRects, shopRects, dayEndRect } from './ui.js';
import { attachInput, inRect } from './input.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const g = createGame(seed);
if (params.get('shot')) applyShot(g, params.get('shot'));

let spaceHeld = false;
let mouseHeld = false;

function routePress(p) {
  ensureAudio();
  if (g.screen === 'select') {
    const r = selectRects();
    r.spots.forEach((rect, i) => { if (inRect(p, rect)) { g.selSpot = i; sfx.ui(); } });
    r.times.forEach((rect, i) => { if (inRect(p, rect)) { g.selTime = i; sfx.ui(); } });
    r.modes.forEach((rect, i) => { if (inRect(p, rect)) { g.selMode = i; sfx.ui(); } });
    if (inRect(p, r.start)) startDay(g);
    return;
  }
  if (g.screen === 'dayend') {
    if (inRect(p, dayEndRect())) { g.day += 1; g.catches = []; g.screen = 'select'; }
    return;
  }
  if (g.panel === 'shop') {
    for (const rect of shopRects()) if (inRect(p, rect)) buyNext(g, rect.kind);
    return;
  }
  if (g.panel) return;
  mouseHeld = true;
  press(g);
}

const input = attachInput(canvas, {
  onAim(frac) { if (g.phase === 'idle' || g.phase === 'charging') g.aim = frac; },
  onPress: routePress,
  onRelease() {
    if (mouseHeld) { mouseHeld = false; release(g); }
  },
  onKey(code, down) {
    if (code === 'Space') {
      ensureAudio();
      if (down && !spaceHeld) {
        spaceHeld = true;
        if (g.screen === 'select') startDay(g);
        else if (g.screen === 'dayend') { g.day += 1; g.catches = []; g.screen = 'select'; }
        else if (!g.panel) press(g);
      } else if (!down) {
        spaceHeld = false;
        release(g);
      }
      return;
    }
    if (!down) return;
    ensureAudio();
    if (g.screen === 'select') {
      if (code === 'ArrowRight' || code === 'KeyD') g.selSpot = (g.selSpot + 1) % 6;
      if (code === 'ArrowLeft' || code === 'KeyA') g.selSpot = (g.selSpot + 5) % 6;
      if (code === 'ArrowDown') g.selTime = (g.selTime + 1) % 4;
      if (code === 'ArrowUp') g.selTime = (g.selTime + 3) % 4;
      if (code === 'KeyQ') g.selMode = (g.selMode + 2) % 3;
      if (code === 'KeyE') g.selMode = (g.selMode + 1) % 3;
      if (code === 'Enter') startDay(g);
      sfx.ui();
      return;
    }
    if (g.screen === 'dayend') {
      if (code === 'Enter') { g.day += 1; g.catches = []; g.screen = 'select'; }
      return;
    }
    // play screen
    if (code === 'KeyL') g.panel = g.panel === 'log' ? null : 'log';
    else if (code === 'KeyB') g.panel = g.panel === 'shop' ? null : 'shop';
    else if (code === 'Escape') { if (g.panel) g.panel = null; else g.paused = !g.paused; }
    else if (code === 'KeyP') g.paused = !g.paused;
    else if (code === 'KeyM' && !g.panel) { g.screen = 'select'; g.phase = 'idle'; g.fight = null; g.lure = null; }
    else if (code === 'KeyT' && !g.panel) waitAnHour(g);
    else if (code === 'KeyN') { const m = toggleMute(); g.toast = m ? 'Sound off' : 'Sound on'; g.toastT = 1.4; }
    else if (g.panel === 'shop' && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(code)) {
      buyNext(g, GEAR_KINDS[Number(code.slice(-1)) - 1]);
    }
    sfx.ui();
  },
});

function drainEvents() {
  for (const e of g.events) {
    if (e === 'landedLegend') sfx.landed(true);
    else if (e === 'landed') sfx.landed(false);
    else if (e === 'surgeWarn') sfx.nibble();
    else if (sfx[e]) sfx[e]();
  }
  g.events.length = 0;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!g.frozen) {
    if (input.held.has('KeyA') || input.held.has('ArrowLeft')) g.aim = Math.max(0, g.aim - dt * 0.7);
    if (input.held.has('KeyD') || input.held.has('ArrowRight')) g.aim = Math.min(1, g.aim + dt * 0.7);
    update(g, dt, spaceHeld || mouseHeld);
    drainEvents();
  }
  ctx.clearRect(0, 0, W, H);
  if (g.screen === 'select') drawSelect(ctx, g);
  else if (g.screen === 'dayend') drawDayEnd(ctx, g);
  else {
    drawScene(ctx, g);
    if (g.panel === 'log') drawLog(ctx, g);
    if (g.panel === 'shop') drawShop(ctx, g);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

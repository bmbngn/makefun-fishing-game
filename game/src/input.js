// Keyboard + mouse, translated into game verbs. The engine never sees a
// key code; main.js decides what each verb means on each screen.
import { W, H } from './config.js';
import { clamp } from './rng.js';

export function attachInput(canvas, handlers) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    handlers.onAim(clamp((p.x - 380) / 810, 0, 1), p);
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toGame(e);
    handlers.onPress(p);
  });
  window.addEventListener('mouseup', () => handlers.onRelease());
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const p = toGame(e.touches[0]);
    handlers.onAim(clamp((p.x - 380) / 810, 0, 1), p);
    handlers.onPress(p);
  }, { passive: false });
  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    handlers.onRelease();
  }, { passive: false });

  const held = new Set();
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    held.add(e.code);
    handlers.onKey(e.code, true);
  });
  window.addEventListener('keyup', (e) => {
    held.delete(e.code);
    handlers.onKey(e.code, false);
  });
  return { held };
}
export const inRect = (p, r) => p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

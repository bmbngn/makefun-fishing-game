// Fish drawing: every species is a parametric body — length, depth, tail,
// fin and pattern from its config row — so a parrotfish, a sturgeon and the
// Moon Eel read as different animals in silhouette before colour even lands.
import { hash01 } from './rng.js';

const LONG = new Set(['moon-eel', 'storm-serpent', 'jade-catfish']);

// Body outline in local space: nose at (+L/2, 0), tail root at (-L/2, 0).
function bodyPath(ctx, L, D, sp) {
  const long = LONG.has(sp.id);
  const nose = long ? 0.42 : 0.5;
  ctx.beginPath();
  ctx.moveTo(L * nose, 0);
  ctx.bezierCurveTo(L * 0.28, -D * 0.62, -L * 0.1, -D * 0.58, -L * 0.42, -D * 0.16);
  ctx.lineTo(-L * 0.5, 0);
  ctx.lineTo(-L * 0.42, D * 0.16);
  ctx.bezierCurveTo(-L * 0.1, D * 0.58, L * 0.28, D * 0.62, L * nose, 0);
  ctx.closePath();
}

function tailPath(ctx, L, D, wag) {
  const spread = D * (0.75 + Math.abs(wag) * 0.25);
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.66, -spread * 0.7, -L * 0.78, -spread);
  ctx.quadraticCurveTo(-L * 0.64, 0, -L * 0.78, spread);
  ctx.quadraticCurveTo(-L * 0.66, spread * 0.7, -L * 0.46, 0);
  ctx.closePath();
}

export function drawFish(ctx, sp, x, y, scale, dir = 1, t = 0, opts = {}) {
  const L = 120 * sp.size * scale;
  const D = L * (LONG.has(sp.id) ? 0.2 : 0.42);
  const wag = Math.sin(t * (opts.panic ? 14 : 6) + (opts.phase || 0));
  const [back, belly, fin] = sp.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((opts.tilt || 0) + wag * 0.03);
  ctx.scale(dir, 1);
  if (!opts.silhouette && (opts.glow || sp.pattern === 'glow')) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, L * 0.85);
    g.addColorStop(0, 'rgba(255,225,140,0.5)');
    g.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, L * 0.85, 0, Math.PI * 2); ctx.fill();
  }
  const body = opts.silhouette ? 'rgba(16,52,74,0.55)' : back;
  const finCol = opts.silhouette ? 'rgba(16,52,74,0.55)' : fin;
  // tail + dorsal + pectoral fins behind the body
  ctx.fillStyle = finCol;
  tailPath(ctx, L, D, wag); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -D * 0.42);
  ctx.quadraticCurveTo(L * 0.12, -D * 0.95, L * 0.3, -D * 0.4);
  ctx.quadraticCurveTo(L * 0.1, -D * 0.3, -L * 0.05, -D * 0.42);
  ctx.fill();
  ctx.save();
  ctx.rotate(0.5 + wag * 0.25);
  ctx.beginPath();
  ctx.ellipse(L * 0.08, D * 0.3, L * 0.14, D * 0.2, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // body with a two-tone belly
  const grad = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, opts.silhouette ? body : belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, L, D, sp); ctx.fill();
  if (!opts.silhouette) {
    ctx.save();
    bodyPath(ctx, L, D, sp); ctx.clip();
    drawPattern(ctx, sp, L, D, fin);
    // surge telegraph: the whole fish flashes hot before it runs
    if (opts.flash) {
      ctx.fillStyle = `rgba(255,84,60,${0.35 + 0.3 * Math.sin(t * 18)})`;
      ctx.fillRect(-L / 2, -D, L, D * 2);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(20,40,60,0.35)';
    ctx.lineWidth = Math.max(1.5, L * 0.012);
    bodyPath(ctx, L, D, sp); ctx.stroke();
    // gill curve, eye, mouth
    ctx.strokeStyle = 'rgba(20,40,60,0.4)';
    ctx.beginPath();
    ctx.arc(L * 0.24, 0, D * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(L * 0.34, -D * 0.14, Math.min(7.5, Math.max(3, L * 0.045)), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16324a';
    ctx.beginPath(); ctx.arc(L * 0.355, -D * 0.14, Math.min(4.2, Math.max(1.8, L * 0.026)), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,60,0.55)';
    ctx.lineWidth = Math.max(1.5, L * 0.014);
    ctx.beginPath();
    ctx.arc(L * 0.44, D * 0.05, L * 0.05, 0.4, 2.4);
    ctx.stroke();
    if (sp.pattern === 'whiskers') {
      ctx.strokeStyle = belly;
      ctx.lineWidth = Math.max(1.5, L * 0.012);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(L * 0.46, D * 0.08 * s);
        ctx.quadraticCurveTo(L * 0.66, D * 0.3 * s, L * 0.78, D * 0.12 * s);
        ctx.stroke();
      }
    }
    if (sp.pattern === 'crown') drawCrown(ctx, L, D);
  }
  ctx.restore();
  return { mouthX: x + dir * L * 0.48, mouthY: y, length: L };
}

function drawCrown(ctx, L, D) {
  ctx.fillStyle = '#ffd93d';
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  const cx = L * 0.3, cy = -D * 0.52, w = L * 0.2, h = D * 0.42;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy);
  ctx.lineTo(cx - w / 2, cy - h * 0.7);
  ctx.lineTo(cx - w / 6, cy - h * 0.3);
  ctx.lineTo(cx, cy - h);
  ctx.lineTo(cx + w / 6, cy - h * 0.3);
  ctx.lineTo(cx + w / 2, cy - h * 0.7);
  ctx.lineTo(cx + w / 2, cy);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
}

function drawPattern(ctx, sp, L, D, fin) {
  ctx.fillStyle = fin;
  if (sp.pattern === 'stripes') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const x = L * (0.24 - i * 0.15);
      ctx.beginPath();
      ctx.ellipse(x, 0, L * 0.035, D * 0.52, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spots' || sp.pattern === 'glow') {
    ctx.globalAlpha = sp.pattern === 'glow' ? 0.9 : 0.6;
    for (let i = 0; i < 14; i++) {
      const x = L * (hash01(i * 7 + sp.id.length) - 0.5) * 0.85;
      const y = D * (hash01(i * 13 + 3) - 0.5) * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, L * (0.02 + hash01(i) * 0.025), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'scales' || sp.pattern === 'armor') {
    ctx.strokeStyle = fin;
    ctx.globalAlpha = sp.pattern === 'armor' ? 0.85 : 0.45;
    ctx.lineWidth = Math.max(1.5, L * 0.014);
    const rows = sp.pattern === 'armor' ? 3 : 4;
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < 6; i++) {
        const x = L * (0.3 - i * 0.13) + (r % 2) * L * 0.05;
        const y = D * (-0.28 + r * 0.19);
        ctx.beginPath();
        ctx.arc(x, y, L * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
}

// Ambient background fish: small silhouettes drifting in the cutaway so the
// water is alive even between casts. Deterministic from the clock.
export function drawAmbientFish(ctx, spot, t, speciesHere) {
  for (let i = 0; i < 7; i++) {
    const sp = speciesHere[i % speciesHere.length];
    const speed = 14 + hash01(i * 31) * 22;
    const span = 1500;
    const raw = (hash01(i * 17) * span + t * speed * (i % 2 ? 1 : -1)) % span;
    const x = 470 + ((raw + span) % span) * 0.5;
    const y = 410 + hash01(i * 23) * 240 + Math.sin(t * 0.8 + i * 2) * 8;
    const scale = (0.3 + hash01(i * 41) * 0.2) / Math.pow(sp.size, 0.6);
    drawFish(ctx, sp, x, y, scale, i % 2 ? 1 : -1, t, { silhouette: true, phase: i });
  }
}

// The postcard itself: sky, shore, the split-level water cutaway, seabed
// scenery per water, and the angler on the dock. Bright risograph colours —
// the field fishes at night in the dark; SUNPOST fishes in daylight you can
// read from across the room.
import { W, H, SURFACE_Y } from './config.js';
import { hash01, clamp } from './rng.js';

export const DOCK_EDGE = 330;
export const lureX = (frac) => 380 + frac * 810;
export const depthY = (depthId) => (depthId === 'shallows' ? 430 : depthId === 'midwater' ? 545 : 650);
export const waveY = (x, t) => SURFACE_Y + Math.sin(x * 0.018 + t * 1.7) * 3.5 + Math.sin(x * 0.05 - t * 2.6) * 1.6;

function skyAndShore(ctx, spot, time, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, spot.sky[1]);
  g.addColorStop(1, spot.sky[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);
  // sun or moon, placed by the hour
  const sx = time.id === 'night' ? 640 : 240 + time.sun * 820;
  const sy = time.id === 'night' ? 50 : 196 - Math.sin(time.sun * Math.PI) * 132;
  if (time.id === 'night') {
    ctx.fillStyle = '#f7f3d8';
    ctx.beginPath(); ctx.arc(sx, sy, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = spot.sky[1];
    ctx.beginPath(); ctx.arc(sx + 13, sy - 6, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = hash01(i * 3) * W, y = hash01(i * 7) * 240;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  } else {
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)');
    glow.addColorStop(0.35, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 160, sy - 160, 320, 320);
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(sx, sy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  // postcard clouds
  ctx.fillStyle = time.id === 'night' ? 'rgba(90,104,160,0.8)' : 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 5; i++) {
    const cx = ((hash01(i * 11) * 1400 + t * (4 + i * 2)) % 1500) - 110;
    const cy = 52 + hash01(i * 19) * 110;
    const s = 0.7 + hash01(i * 29) * 0.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38 * s, cy + 6 * s, 40 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 42 * s, cy + 5 * s, 44 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // layered hills / far shore
  hillLayer(ctx, spot.hill2, 252, 46, 3);
  hillLayer(ctx, spot.hill, 284, 34, 7);
  if (spot.kind === 'pier' || spot.kind === 'storm') lighthouse(ctx, spot, t);
  if (spot.kind === 'mangrove') mangroveCanopy(ctx, spot);
  if (spot.kind === 'rapids') pineShore(ctx, spot);
}
function hillLayer(ctx, color, base, amp, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= W; x += 32) {
    ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - hash01((x >> 5) + seed * 91) * 10);
  }
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
}
function lighthouse(ctx, spot, t) {
  const x = 1152, y = SURFACE_Y;
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath();
  ctx.moveTo(x - 20, y); ctx.lineTo(x - 12, y - 118); ctx.lineTo(x + 12, y - 118); ctx.lineTo(x + 20, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(x - 16, y - 92, 32, 20);
  ctx.fillRect(x - 19, y - 46, 38, 20);
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(x - 14, y - 136, 28, 20);
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 136); ctx.lineTo(x, y - 156); ctx.lineTo(x + 18, y - 136);
  ctx.closePath(); ctx.fill();
  const beam = 0.5 + 0.5 * Math.sin(t * 0.7);
  const grad = ctx.createLinearGradient(x, y - 126, x - 340, y - 70);
  grad.addColorStop(0, `rgba(255,240,170,${0.5 * beam + 0.15})`);
  grad.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 126); ctx.lineTo(x - 350, y - 112); ctx.lineTo(x - 350, y - 28);
  ctx.closePath(); ctx.fill();
}
function mangroveCanopy(ctx, spot) {
  ctx.strokeStyle = '#4c3a28';
  ctx.lineWidth = 9;
  for (let i = 0; i < 6; i++) {
    const x = 420 + i * 150 + hash01(i) * 40;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.quadraticCurveTo(x + 14, SURFACE_Y - 70, x - 8, SURFACE_Y - 128);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#2c7a4b' : '#3e9c5f';
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.ellipse(x - 34 + j * 24, SURFACE_Y - 138 - hash01(i * 9 + j) * 26, 40, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function pineShore(ctx, spot) {
  for (let i = 0; i < 16; i++) {
    const x = 360 + i * 58 + hash01(i * 5) * 22;
    const h = 52 + hash01(i * 13) * 46;
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(x - 3, SURFACE_Y - 12, 6, 14);
    ctx.fillStyle = i % 2 ? '#2f6b4f' : '#3c8464';
    for (let j = 0; j < 3; j++) {
      const wdt = 30 - j * 8, y = SURFACE_Y - 10 - j * h * 0.3;
      ctx.beginPath();
      ctx.moveTo(x - wdt, y); ctx.lineTo(x, y - h * 0.42); ctx.lineTo(x + wdt, y);
      ctx.closePath(); ctx.fill();
    }
  }
}

function waterBody(ctx, spot, time, t) {
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, 716);
  g.addColorStop(0, spot.water[0]);
  g.addColorStop(1, spot.water[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, SURFACE_Y, W, 716 - SURFACE_Y);
  // god rays in daylight, lantern shafts at the pier
  ctx.save();
  ctx.beginPath(); ctx.rect(0, SURFACE_Y, W, 716 - SURFACE_Y); ctx.clip();
  const rayCol = time.id === 'night' ? 'rgba(255,209,102,0.10)' : 'rgba(255,255,230,0.16)';
  ctx.fillStyle = rayCol;
  for (let i = 0; i < 6; i++) {
    const x = 380 + i * 150 + Math.sin(t * 0.4 + i * 1.7) * 22;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 54, SURFACE_Y);
    ctx.lineTo(x + 130, 716);
    ctx.lineTo(x + 30, 716);
    ctx.closePath(); ctx.fill();
  }
  // drifting plankton sparkle
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const x = 340 + hash01(i * 3) * 920 + Math.sin(t * 0.6 + i) * 6;
    const y = SURFACE_Y + 26 + hash01(i * 7) * 350;
    ctx.globalAlpha = 0.18 + 0.4 * Math.abs(Math.sin(t + i * 1.3));
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // seabed
  ctx.fillStyle = spot.bed;
  ctx.beginPath();
  ctx.moveTo(0, 716);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 688 - Math.sin(x * 0.006 + 2) * 14 - hash01(x >> 4) * 8);
  ctx.lineTo(W, 716);
  ctx.closePath(); ctx.fill();
  seabedScenery(ctx, spot, t);
  // surface line with foam caps; storm and rapids throw white water
  const rough = spot.kind === 'storm' ? 2.2 : spot.kind === 'rapids' ? 1.7 : 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 250; x <= W; x += 14) {
    const y = SURFACE_Y + (waveY(x, t) - SURFACE_Y) * rough;
    if (x === 250) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < (rough > 1.4 ? 42 : 14); i++) {
    const x = 360 + ((hash01(i * 21) * 900 + t * (rough > 1.4 ? 46 : 10)) % 900);
    const y = SURFACE_Y + (waveY(x, t) - SURFACE_Y) * rough - 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + hash01(i) * 16, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (time.dark > 0) {
    ctx.fillStyle = `rgba(18,24,58,${time.dark * 0.32})`;
    ctx.fillRect(0, 0, W, 716);
  }
}

function seabedScenery(ctx, spot, t) {
  const sway = Math.sin(t * 1.1) * 4;
  if (spot.kind === 'reef') {
    const cols = ['#ff5d8f', '#ff9e5e', '#c77dff', '#ff5d8f', '#ffb703'];
    for (let i = 0; i < 14; i++) {
      const x = 390 + i * 64 + hash01(i * 3) * 30;
      const h = 22 + hash01(i * 7) * 40;
      ctx.strokeStyle = cols[i % cols.length];
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        const bh = h * (1 - Math.abs(b) * 0.18) * (0.8 + hash01(i * 9 + b + 2) * 0.4);
        ctx.beginPath();
        ctx.moveTo(x, 702);
        ctx.quadraticCurveTo(x + b * 11 + sway, 702 - bh * 0.6, x + b * 19 + sway * 1.6, 702 - bh);
        ctx.stroke();
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.arc(x + b * 19 + sway * 1.6, 702 - bh, 4.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = cols[(i + 2) % cols.length];
      ctx.beginPath(); ctx.arc(x + 16, 696, 8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (spot.kind === 'mangrove') {
    ctx.strokeStyle = '#4c3a28';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = 400 + i * 104;
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        ctx.moveTo(x, SURFACE_Y + 4);
        ctx.quadraticCurveTo(x + r * 26, 520, x + r * 40, 706);
        ctx.stroke();
      }
    }
  } else if (spot.kind === 'lake' || spot.kind === 'pier') {
    for (let i = 0; i < 26; i++) {
      const x = 360 + hash01(i * 9) * 900;
      const h = 44 + hash01(i * 15) * 84;
      ctx.strokeStyle = spot.kind === 'lake' ? '#3e9c5f' : '#2e6b6e';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, 706);
      ctx.quadraticCurveTo(x + sway, 706 - h * 0.6, x + sway * 2, 706 - h);
      ctx.stroke();
      if (spot.kind === 'lake' && i % 4 === 0) {
        ctx.fillStyle = '#8a5a33';
        ctx.beginPath(); ctx.ellipse(x + sway * 2, 700 - h, 5, 13, 0.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else {
    // rapids + storm: boulders with foam collars
    for (let i = 0; i < 10; i++) {
      const x = 400 + i * 92 + hash01(i * 6) * 34;
      const r = 24 + hash01(i * 11) * 34;
      ctx.fillStyle = i % 2 ? '#8b93a1' : '#767f8f';
      ctx.beginPath();
      ctx.ellipse(x, 706 - r * 0.3, r, r * 0.72, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, 706 - r * 0.78, r * 0.4, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawWorld(ctx, spot, time, t) {
  skyAndShore(ctx, spot, time, t);
  waterBody(ctx, spot, time, t);
  // the dock/angler/rod are drawn by render.js, which needs the rod tip
}

// Dock, angler and rod. `bend` 0..1 bows the rod toward the fish; returns
// the rod tip so the line can be drawn from exactly there.
export function drawDock(ctx, spot, time, t, bend = 0, charging = 0) {
  // cliff / shore block on the left, tapering under the water with strata
  ctx.fillStyle = spot.hill2;
  ctx.beginPath();
  ctx.moveTo(0, 716); ctx.lineTo(0, 268);
  ctx.quadraticCurveTo(150, 252, 268, 292);
  ctx.quadraticCurveTo(330, 312, 332, 372);
  ctx.quadraticCurveTo(306, 540, 252, 716);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 716); ctx.lineTo(0, 340); ctx.lineTo(336, 340);
  ctx.quadraticCurveTo(306, 540, 252, 716);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 392 + i * 56, 340, 17);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 22; i++) {
    ctx.beginPath();
    ctx.arc(hash01(i * 7) * 280, 380 + hash01(i * 11) * 320, 3 + hash01(i) * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = spot.hill;
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.lineTo(0, 268);
  ctx.quadraticCurveTo(150, 252, 268, 292);
  ctx.quadraticCurveTo(318, 308, 330, 344);
  ctx.lineTo(0, 344);
  ctx.closePath(); ctx.fill();
  // planks
  ctx.fillStyle = '#a4713f';
  ctx.fillRect(196, 300, 168, 14);
  ctx.fillStyle = '#8a5a33';
  for (let i = 0; i < 6; i++) ctx.fillRect(202 + i * 27, 300, 3, 14);
  ctx.fillRect(216, 314, 12, 96);
  ctx.fillRect(332, 314, 12, 118);
  if (spot.kind === 'pier') {
    for (const lx of [214]) {
      ctx.strokeStyle = '#3a2c1e';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(lx, 300); ctx.lineTo(lx, 196); ctx.stroke();
      const glow = ctx.createRadialGradient(lx, 186, 4, lx, 186, 74);
      glow.addColorStop(0, 'rgba(255,214,120,0.9)');
      glow.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 78, 108, 156, 156);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(lx, 186, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  // bucket on the planks + tackle box on the grass: the day's work, placed
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(302, 300); ctx.lineTo(308, 266); ctx.lineTo(340, 266); ctx.lineTo(345, 300);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c7431f';
  ctx.fillRect(306, 260, 37, 9);
  ctx.fillStyle = '#2a9d8f';
  ctx.fillRect(118, 258, 46, 28);
  ctx.fillStyle = '#1f7a6e';
  ctx.fillRect(118, 258, 46, 9);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(136, 268, 10, 7);
  // angler: straw hat, coral shirt, planted boots — small but unmistakable
  const ax = 258, ay = 300;
  const lean = bend * 10 - charging * 7;
  ctx.strokeStyle = '#2b3a55';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 44); ctx.lineTo(ax - 12, ay - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 44); ctx.lineTo(ax + 20, ay - 2); ctx.stroke();
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(ax - 16, ay - 46);
  ctx.quadraticCurveTo(ax - 18 + lean, ay - 92, ax + lean, ay - 98);
  ctx.quadraticCurveTo(ax + 20 + lean, ay - 92, ax + 18, ay - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(ax + 2 + lean, ay - 112, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7d154';
  ctx.beginPath(); ctx.ellipse(ax + 2 + lean, ay - 122, 30, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 2 + lean, ay - 128, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(ax - 13 + lean, ay - 126, 31, 6);
  // arms to the rod grip
  const gripX = ax + 34 + lean, gripY = ay - 78;
  ctx.strokeStyle = '#f2c49b';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ax + 12 + lean, ay - 88); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8 + lean, ay - 80); ctx.lineTo(gripX - 12, gripY + 12); ctx.stroke();
  // rod: a quadratic bowed by tension or by the cast charge
  const tipX = gripX + 168 - bend * 46 - charging * 66;
  const tipY = gripY - 118 + bend * 74 + charging * 40;
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 22, gripY + 16);
  ctx.quadraticCurveTo(gripX + 92, gripY - 104 + bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(gripX + 2, gripY + 14, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2.5; ctx.stroke();
  return { tipX, tipY, gripX, gripY };
}

export function drawBobber(ctx, x, y, dip = 0) {
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -24); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -27, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSplash(ctx, x, y, t, big = false) {
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const r = ((t * 46 + i * 22) % 66) * (big ? 1.5 : 1);
    ctx.globalAlpha = clamp(1 - r / (big ? 100 : 66), 0, 1) * 0.8;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const drops = big ? 16 : 8;
  for (let i = 0; i < drops; i++) {
    const a = hash01(i * 7) * Math.PI - Math.PI;
    const dist = (big ? 64 : 36) * (0.4 + hash01(i * 13) * 0.6);
    const dx = Math.cos(a) * dist;
    const dy = Math.sin(a) * dist * 0.75 - Math.abs(Math.sin(t * 6 + i)) * 12;
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2.6 + hash01(i) * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

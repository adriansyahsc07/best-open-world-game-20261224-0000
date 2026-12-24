// Tidebound Vale main loop: camera that frames the distance, weighted movement on
// foot and in the buggy, day cycle light, and the whole valley drawn each frame.
import { WORLD, VIEW, LANDMARKS, makeScatter } from './world-data.js';
import { drawBiomes, drawMountains, drawRoads, drawScatter, drawLandmark, drawShells, isWater } from './terrain.js';
import { drawTraveller, drawBuggy, drawVillager, drawDeer } from './actors.js';
import { drawHud, drawFullMap, drawRouteLine } from './hud.js';
import { makeState, updateQuests, showToast } from './quests.js';
import { installInput, moveVector, sprinting, keys } from './input.js';
import { unlockAudio, playEvent, setEngine } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w; canvas.height = VIEW.h;

const state = makeState();
const scatter = makeScatter();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, state);

const cam = { x: 0, y: 0, w: VIEW.w / VIEW.scale, h: VIEW.h / VIEW.scale };
function updateCamera(snap = false) {
  const lookX = Math.cos(state.player.angle) * (state.driving ? 260 : 110);
  const lookY = Math.sin(state.player.angle) * (state.driving ? 170 : 70);
  const tx = Math.max(0, Math.min(WORLD.w - cam.w, state.player.x + lookX - cam.w / 2));
  const ty = Math.max(0, Math.min(WORLD.h - cam.h, state.player.y + lookY - cam.h / 2));
  if (snap) { cam.x = tx; cam.y = ty; }
  else { cam.x += (tx - cam.x) * 0.08; cam.y += (ty - cam.y) * 0.08; }
}
updateCamera(true);

function tryMove(entity, nx, ny) {
  nx = Math.max(50, Math.min(WORLD.w - 50, nx));
  ny = Math.max(300, Math.min(WORLD.h - 50, ny));
  if (!isWater(nx, entity.y)) entity.x = nx;
  if (!isWater(entity.x, ny)) entity.y = ny;
}

function step(dt) {
  state.t += dt;
  state.dayT = (state.dayT + dt / 420) % 1;
  const mv = moveVector();
  const p = state.player;
  if (state.driving) {
    const b = state.buggy;
    const throttle = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
    const steer = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
    b.speed += throttle * 620 * dt;
    b.speed -= b.speed * 0.85 * dt;                       // rolling drag: weight, not ice
    b.speed = Math.max(-260, Math.min(760, b.speed));
    if (Math.abs(b.speed) > 8) b.angle += steer * 1.9 * dt * Math.sign(b.speed) * Math.min(1, Math.abs(b.speed) / 300);
    tryMove(b, b.x + Math.cos(b.angle) * b.speed * dt, b.y + Math.sin(b.angle) * b.speed * dt);
    p.x = b.x; p.y = b.y; p.angle = b.angle; p.moving = Math.abs(b.speed) > 20;
    setEngine(true, b.speed / 760);
  } else {
    setEngine(false, 0);
    const speed = sprinting() ? 430 : 275;
    const accel = 9;                                      // eased start/stop: movement has weight
    p.vx += (mv.x * speed - p.vx) * Math.min(1, accel * dt);
    p.vy += (mv.y * speed - p.vy) * Math.min(1, accel * dt);
    tryMove(p, p.x + p.vx * dt, p.y + p.vy * dt);
    p.moving = Math.hypot(p.vx, p.vy) > 24;
    if (p.moving) { p.angle = Math.atan2(p.vy, p.vx); p.walk += dt * (sprinting() ? 13 : 9.5); }
  }
  for (const event of updateQuests(state, dt)) playEvent(event);
  updateCamera();
}

function dayTint() {
  const d = state.dayT;
  if (d < 0.62) return null;                              // bright day
  if (d < 0.82) return 'rgba(255,140,60,0.16)';           // golden hour
  return 'rgba(18,28,72,0.34)';                           // dusk
}

function draw() {
  ctx.fillStyle = '#79b657'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.save();
  ctx.scale(VIEW.scale, VIEW.scale);
  ctx.translate(-cam.x, -cam.y);
  drawBiomes(ctx, state.t);
  drawRoads(ctx);
  drawMountains(ctx);
  drawScatter(ctx, scatter, cam);
  drawShells(ctx, state.shells, state.t);
  drawRouteLine(ctx, state, cam);
  const sortedLandmarks = [...LANDMARKS].sort((a, b) => a.y - b.y);
  for (const lm of sortedLandmarks) {
    if (lm.x > cam.x - 520 && lm.x < cam.x + cam.w + 520 && lm.y > cam.y - 520 && lm.y < cam.y + cam.h + 520) {
      drawLandmark(ctx, lm, state.t, state.discovered.has(lm.id));
    }
  }
  for (const deer of state.deer) drawDeer(ctx, deer, state.t);
  for (const npc of state.npcs) drawVillager(ctx, npc, state.t);
  drawBuggy(ctx, state.buggy.x, state.buggy.y, state.buggy.angle, state.buggy.speed, state.t, state.driving);
  if (!state.driving) {
    drawTraveller(ctx, state.player.x, state.player.y, state.player.angle, state.player.walk, state.player.moving, 1.35);
  }
  ctx.restore();
  const tint = dayTint();
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  // Soft vignette keeps the horizon framed.
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,30,25,0.30)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawHud(ctx, state);
  if (state.mapOpen) drawFullMap(ctx, state);
  const status = document.getElementById('status');
  if (status) status.textContent = `Tidebound Vale. Discovered ${state.discovered.size} of 12 landmarks, ${state.shellsGot} of 36 shells.`;
}

installInput(canvas,
  (fx, fy) => {
    unlockAudio();
    if (state.mapOpen) { state.mapOpen = false; return; }
    state.waypoint = { x: cam.x + fx * cam.w, y: cam.y + fy * cam.h, name: 'Waypoint' };
    showToast(state, '📍 Waypoint set — gold route updated (click task target to clear)');
  },
  () => { unlockAudio(); state.mapOpen = !state.mapOpen; },
  () => {
    unlockAudio();
    const near = Math.hypot(state.buggy.x - state.player.x, state.buggy.y - state.player.y) < 170;
    if (state.driving) {
      state.driving = false; state.buggy.speed = 0;
      state.player.x = state.buggy.x + 70; state.player.y = state.buggy.y + 40;
      playEvent('door'); showToast(state, '🚶 On foot again — the valley is yours to cross');
    } else if (near) {
      state.driving = true; playEvent('door');
      showToast(state, '🚗 Vale Runner: W/S drive, A/D steer — roads, meadows, bridges');
    }
  });
addEventListener('keydown', unlockAudio, { once: true });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (!shot) step(dt); else { state.t += dt * 0.25; updateCamera(); }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless simulation hook: proves the world steps without NaN (used by checks).
window.__tidebound = { state, step, draw };

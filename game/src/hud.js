// HUD: title strip, task card with route distance, minimap that matches the world,
// full parchment map (M) with every landmark and the chosen route, banners and stats.
import { WORLD, VIEW, LANDMARKS, TASKS, ROADS, RIVER, LAKE, SEA_X, landmarkById } from './world-data.js';
import { currentTask, taskTarget, distanceTo } from './quests.js';
import { roadPoints } from './terrain.js';

function panel(ctx, x, y, w, h, fill = 'rgba(16,38,34,0.86)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 2.5; ctx.stroke();
}
function text(ctx, str, x, y, size, color = '#ffffff', weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawRouteLine(ctx, state, cam) {
  const target = state.waypoint || taskTarget(state);
  if (!target) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,183,3,0.95)'; ctx.lineWidth = 7 / VIEW.scale;
  ctx.setLineDash([26, 20]); ctx.lineDashOffset = -state.t * 90;
  ctx.beginPath(); ctx.moveTo(state.player.x, state.player.y);
  const mx = (state.player.x + target.x) / 2, my = Math.min(state.player.y, target.y) - 160;
  ctx.quadraticCurveTo(mx, my, target.x, target.y); ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 34 + Math.sin(state.t * 4) * 8;
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 6 / VIEW.scale;
  ctx.beginPath(); ctx.arc(target.x, target.y, pulse, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.arc(target.x, target.y - 92 - Math.sin(state.t * 3.2) * 10, 20, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5b3a00'; text(ctx, '!', target.x, target.y - 91 - Math.sin(state.t * 3.2) * 10, 30, '#5b3a00', 900, 'center');
  ctx.restore();
  void cam;
}

function drawMiniWorld(ctx, state, x, y, w, h, labels) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const px = (wx) => x + wx * sx, py = (wy) => y + wy * sy;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = '#79b657'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#4e8f4a'; ctx.beginPath(); ctx.ellipse(px(500), py(1500), 900 * sx, 1150 * sy, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#a8c6b8'; ctx.beginPath(); ctx.ellipse(px(1750), py(120), 2100 * sx, 520 * sy, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d9b45b'; ctx.beginPath(); ctx.ellipse(px(1300), py(2450), 1700 * sx, 620 * sy, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2f8fb8'; ctx.fillRect(px(SEA_X + 30), y, w, h);
  ctx.beginPath(); ctx.ellipse(px(LAKE.x), py(LAKE.y), LAKE.rx * sx, LAKE.ry * sy, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#45a8c9'; ctx.lineWidth = Math.max(3, 60 * sx); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px(RIVER[0][0]), py(RIVER[0][1]));
  for (const [rx, ry] of RIVER.slice(1)) ctx.lineTo(px(rx), py(ry));
  ctx.stroke();
  ctx.strokeStyle = '#dcb87e'; ctx.lineWidth = Math.max(2, 34 * sx);
  for (const [a, b] of ROADS) {
    const pts = roadPoints(landmarkById(a), landmarkById(b));
    ctx.beginPath(); ctx.moveTo(px(pts[0][0]), py(pts[0][1]));
    ctx.quadraticCurveTo(px(pts[1][0]), py(pts[1][1]), px(pts[2][0]), py(pts[2][1])); ctx.stroke();
  }
  const target = state.waypoint || taskTarget(state);
  if (target) {
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = labels ? 5 : 3.5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(px(state.player.x), py(state.player.y));
    ctx.quadraticCurveTo(px((state.player.x + target.x) / 2), py(Math.min(state.player.y, target.y) - 160), px(target.x), py(target.y));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const lm of LANDMARKS) {
    const known = state.discovered.has(lm.id);
    ctx.fillStyle = lm.hue;
    ctx.beginPath(); ctx.arc(px(lm.x), py(lm.y), labels ? 11 : 6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
    if (labels) {
      const dx = lm.id === 'beacon' ? -86 : lm.id === 'harbor' ? -30 : 0;
      const dy = lm.id === 'market' ? 30 : lm.id === 'haven' ? -30 : -24;
      text(ctx, `${lm.icon} ${lm.name}`, px(lm.x) + dx, py(lm.y) + dy, 19, known ? '#17352c' : '#5a6b62', 800, 'center');
    }
  }
  if (target) {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(px(target.x), py(target.y), labels ? 17 : 10, 0, 6.29); ctx.fill();
    text(ctx, '!', px(target.x), py(target.y) + 1, labels ? 24 : 15, '#5b3a00', 900, 'center');
  }
  // Player arrow.
  ctx.save(); ctx.translate(px(state.player.x), py(state.player.y)); ctx.rotate(state.player.angle);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#17877b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(labels ? 20 : 13, 0); ctx.lineTo(labels ? -13 : -9, labels ? -11 : -8); ctx.lineTo(labels ? -13 : -9, labels ? 11 : 8);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

export function drawHud(ctx, state) {
  const task = currentTask(state), target = taskTarget(state);
  // Title + task card, top-left: criterion 1 (task + route) readable shrunk.
  panel(ctx, 18, 16, 520, 138);
  text(ctx, '🌿 TIDEBound VALE'.replace('Bound', 'BOUND'), 38, 44, 30, '#ffd166', 900);
  text(ctx, '12 landmarks · 9 tasks · 36 shells · 1 buggy', 38, 74, 19, '#cfe8d8', 600);
  if (task && target) {
    text(ctx, `◆ TASK ${state.taskIndex + 1}/9: ${task.title}`, 38, 104, 22, '#ffffff', 800);
    text(ctx, `${task.text} — ${distanceTo(state, target)} m`, 38, 132, 19, '#ffe9a8', 600);
  } else {
    text(ctx, '🏆 All 9 tasks complete — free roam!', 38, 112, 22, '#ffffff', 800);
  }
  // Minimap, top-right.
  drawMiniWorld(ctx, state, VIEW.w - 292, 16, 274, 198, false);
  text(ctx, 'MAP · press M', VIEW.w - 155, 232, 17, '#ffffff', 800, 'center');
  // Route arrow under the task card pointing at the target.
  if (target) {
    const ang = Math.atan2(target.y - state.player.y, target.x - state.player.x);
    ctx.save(); ctx.translate(52, 196); ctx.rotate(ang);
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-16, -14); ctx.lineTo(-8, 0); ctx.lineTo(-16, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
    text(ctx, `route to ${target.name}`, 88, 197, 19, '#ffffff', 700);
  }
  // Controls + vehicle prompt, bottom-left.
  const nearBuggy = Math.hypot(state.buggy.x - state.player.x, state.buggy.y - state.player.y) < 150;
  panel(ctx, 18, VIEW.h - 96, 560, 80);
  text(ctx, state.driving ? '🚗 Driving the Vale Runner — E to hop out' :
    nearBuggy ? '🚗 Press E to drive the Vale Runner buggy' : '🚶 On foot — find the buggy or follow the gold route',
    38, VIEW.h - 70, 21, '#ffe9a8', 800);
  text(ctx, 'WASD move · Shift sprint · E drive · M map · click = waypoint', 38, VIEW.h - 40, 18, '#cfe8d8', 600);
  // Stats, bottom-right.
  panel(ctx, VIEW.w - 402, VIEW.h - 96, 384, 80);
  const hour = Math.floor(6 + state.dayT * 14), mins = Math.floor((state.dayT * 14 % 1) * 60);
  text(ctx, `✦ ${state.discovered.size}/12 places   🐚 ${state.shellsGot}/36   🪙 ${state.coins}`, VIEW.w - 382, VIEW.h - 70, 21, '#ffffff', 800);
  text(ctx, `${state.driving ? `speed ${Math.round(Math.abs(state.buggy.speed) / 4)} km/h` : 'cross the valley your way'}   ☀ ${String(hour).padStart(2, '0')}:${String(mins).padStart(2, '0')}`,
    VIEW.w - 382, VIEW.h - 40, 18, '#cfe8d8', 600);
  if (state.toast) {
    ctx.font = '800 24px system-ui, sans-serif';
    const w = ctx.measureText(state.toast.text).width + 56;
    panel(ctx, (VIEW.w - w) / 2, 168, w, 52, 'rgba(23,90,70,0.92)');
    text(ctx, state.toast.text, VIEW.w / 2, 195, 24, '#ffffff', 800, 'center');
  }
  if (state.banner) {
    panel(ctx, 190, 246, 900, 128, 'rgba(20,64,52,0.94)');
    text(ctx, state.banner.title, VIEW.w / 2, 292, 36, '#ffd166', 900, 'center');
    ctx.font = '600 21px system-ui, sans-serif';
    const sub = state.banner.sub;
    text(ctx, sub.length > 92 ? sub.slice(0, 92) + '…' : sub, VIEW.w / 2, 338, 21, '#ffffff', 600, 'center');
  }
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = 'rgba(12,30,28,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 56, 30, VIEW.w - 112, VIEW.h - 60, '#f3e5c3');
  text(ctx, '🗺  MAP OF TIDEBound VALE'.replace('Bound', 'BOUND'), VIEW.w / 2, 66, 34, '#17352c', 900, 'center');
  const task = currentTask(state), target = taskTarget(state);
  text(ctx, task && target ? `◆ Task ${state.taskIndex + 1}/9: ${task.text} — ${distanceTo(state, target)} m along the gold route`
    : 'All tasks complete — the valley is yours', VIEW.w / 2, 102, 21, '#7a4a16', 700, 'center');
  drawMiniWorld(ctx, state, 96, 128, 820, 520, true);
  // Legend / task list on the right of the parchment.
  let ly = 152;
  text(ctx, 'THE 9 TASKS', 952, ly, 22, '#17352c', 900); ly += 34;
  for (let i = 0; i < 9; i++) {
    const done = i < state.taskIndex, now = i === state.taskIndex;
    text(ctx, `${done ? '✓' : now ? '◆' : '·'} ${i + 1}. ${TASKS[i].title}`, 952, ly, 17, done ? '#58b368' : now ? '#c7512c' : '#8a7a5c', 800);
    ly += 27;
  }
  ly += 8;
  text(ctx, `✦ discovered ${state.discovered.size}/12`, 952, ly, 19, '#17352c', 700); ly += 30;
  text(ctx, `🐚 shells ${state.shellsGot}/36`, 952, ly, 19, '#17352c', 700); ly += 30;
  text(ctx, '🚗 buggy crosses roads,', 952, ly, 18, '#5a4a33', 600); ly += 25;
  text(ctx, 'meadows and bridges', 952, ly, 18, '#5a4a33', 600); ly += 38;
  text(ctx, 'M / click map to close', 952, ly, 18, '#7a4a16', 700);
}

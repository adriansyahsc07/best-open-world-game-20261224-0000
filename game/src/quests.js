// Quest and discovery state: nine chained tasks across the valley, twelve landmarks
// to discover, thirty-six tide shells, coins, and the banners that celebrate each one.
import { LANDMARKS, TASKS, NPCS, landmarkById, makeShells, seeded } from './world-data.js';

export function makeState() {
  const rand = seeded(13579);
  return {
    t: 0, dayT: 0.32, // 0 dawn .. 1 night, cycles slowly
    player: { x: 1450, y: 1500, vx: 0, vy: 0, angle: -0.6, walk: 0, moving: false },
    buggy: { x: 1565, y: 1565, angle: -0.5, speed: 0 },
    driving: false,
    taskIndex: 1, coins: 120, shells: makeShells(), shellsGot: 14,
    discovered: new Set(['haven', 'windmill', 'grove', 'falls', 'garden', 'harbor']),
    banner: null, toast: null, mapOpen: false, waypoint: null, finished: false,
    npcs: NPCS.map((n, i) => {
      const home = landmarkById(n.home);
      return { ...n, x: home.x + 185, y: home.y + 175, phase: i * 1.7, tx: home.x, ty: home.y, wait: rand() * 3 };
    }),
    deer: Array.from({ length: 7 }, (_, i) => ({
      x: 700 + rand() * 2200, y: 500 + rand() * 1700, dir: i % 2 ? 1 : -1, phase: rand() * 6,
    })),
  };
}

export function currentTask(state) {
  return state.taskIndex < TASKS.length ? TASKS[state.taskIndex] : null;
}
export function taskTarget(state) {
  const task = currentTask(state);
  return task ? landmarkById(task.target) : null;
}
export function distanceTo(state, place) {
  return Math.round(Math.hypot(place.x - state.player.x, place.y - state.player.y) / 4);
}

export function showBanner(state, title, sub, seconds = 4.5) {
  state.banner = { title, sub, until: state.t + seconds };
}
export function showToast(state, text, seconds = 3.5) {
  state.toast = { text, until: state.t + seconds };
}

// Returns events the main loop turns into sound: 'task', 'discover', 'shell', 'win'.
export function updateQuests(state, dt) {
  const events = [];
  const p = state.player;
  for (const lm of LANDMARKS) {
    if (!state.discovered.has(lm.id) && Math.hypot(lm.x - p.x, lm.y - p.y) < 330) {
      state.discovered.add(lm.id);
      showToast(state, `✦ Discovered ${lm.name}  (${state.discovered.size}/12)`);
      events.push('discover');
    }
  }
  for (const shell of state.shells) {
    if (!shell.taken && Math.hypot(shell.x - p.x, shell.y - p.y) < 62) {
      shell.taken = true; state.shellsGot += 1; state.coins += 5;
      showToast(state, `🐚 Tide shell ${state.shellsGot}/36  ·  +5 coins`);
      events.push('shell');
    }
  }
  const task = currentTask(state), target = taskTarget(state);
  if (task && target && Math.hypot(target.x - p.x, target.y - p.y) < 240) {
    state.coins += 60;
    state.taskIndex += 1;
    if (state.taskIndex >= TASKS.length) {
      state.finished = true;
      showBanner(state, '🏆 THE TIDE FESTIVAL BEGINS!', `All 9 tasks complete · ${state.discovered.size}/12 landmarks · ${state.shellsGot}/36 shells · ${state.coins} coins`, 9);
      events.push('win');
    } else {
      const next = TASKS[state.taskIndex];
      showBanner(state, `✓ TASK COMPLETE: ${task.title}`, `Reward: ${task.reward} + 60 coins  →  Next: ${next.text}`);
      events.push('task');
    }
  }
  // Villagers stroll around their home; deer drift through the meadows.
  for (const npc of state.npcs) {
    npc.wait -= dt;
    const dx = npc.tx - npc.x, dy = npc.ty - npc.y, d = Math.hypot(dx, dy);
    if (d < 14 && npc.wait <= 0) {
      const home = landmarkById(npc.home);
      npc.tx = home.x + (Math.sin(state.t * 0.37 + npc.phase * 9) * 190);
      npc.ty = home.y + 60 + Math.cos(state.t * 0.29 + npc.phase * 7) * 110;
      npc.wait = 2.5;
    } else if (d >= 14) {
      npc.x += (dx / d) * 52 * dt; npc.y += (dy / d) * 52 * dt;
    }
  }
  for (const deer of state.deer) {
    deer.x += deer.dir * 34 * dt;
    deer.y += Math.sin(state.t * 0.6 + deer.phase) * 16 * dt;
    if (deer.x < 260 || deer.x > 3250) deer.dir *= -1;
    deer.x = Math.max(220, Math.min(3280, deer.x));
    deer.y = Math.max(420, Math.min(2380, deer.y));
  }
  if (state.banner && state.t > state.banner.until) state.banner = null;
  if (state.toast && state.t > state.toast.until) state.toast = null;
  return events;
}

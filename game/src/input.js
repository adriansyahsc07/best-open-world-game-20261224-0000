// Keyboard and mouse input: WASD/arrows to roam, Shift to sprint, E to drive or
// interact, M for the full map, click anywhere to drop a route waypoint.
export const keys = {};
export const pressed = {};

export function installInput(canvas, onWaypoint, onToggleMap, onInteract) {
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!keys[k]) pressed[k] = true;
    keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'm') onToggleMap();
    if (k === 'e') onInteract();
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    onWaypoint((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  });
}

export function moveVector() {
  let x = 0, y = 0;
  if (keys['a'] || keys['arrowleft']) x -= 1;
  if (keys['d'] || keys['arrowright']) x += 1;
  if (keys['w'] || keys['arrowup']) y -= 1;
  if (keys['s'] || keys['arrowdown']) y += 1;
  const len = Math.hypot(x, y);
  return len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}
export function sprinting() { return Boolean(keys['shift']); }

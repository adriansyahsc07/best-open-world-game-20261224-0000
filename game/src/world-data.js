// Tidebound Vale world data: one valley, twelve named landmarks, nine chained tasks,
// thirty-six tide shells and the road network that ties every biome together.
export const WORLD = { w: 3600, h: 2600 };
export const VIEW = { w: 1280, h: 720, scale: 0.62 };

export const LANDMARKS = [
  { id: 'haven',    name: 'Havenbrook Town',   x: 1620, y: 1320, kind: 'town',     icon: '⌂', hue: '#e8a04c' },
  { id: 'beacon',   name: 'Beacon Lighthouse', x: 3220, y: 760,  kind: 'lighthouse', icon: '♜', hue: '#e4572e' },
  { id: 'temple',   name: 'Sky Temple',        x: 1760, y: 330,  kind: 'temple',   icon: '△', hue: '#f2d16b' },
  { id: 'falls',    name: 'Mistral Falls',     x: 760,  y: 620,  kind: 'falls',    icon: '≋', hue: '#4cc9d8' },
  { id: 'grove',    name: 'Elder Grove',       x: 430,  y: 1420, kind: 'grove',    icon: '♣', hue: '#58b368' },
  { id: 'harbor',   name: 'Saltwind Harbor',   x: 3050, y: 1680, kind: 'harbor',   icon: '⚓', hue: '#3e7cb1' },
  { id: 'windmill', name: 'Amber Windmill',    x: 1180, y: 2050, kind: 'windmill', icon: '✳', hue: '#d9a441' },
  { id: 'caves',    name: 'Echo Caves',        x: 2620, y: 420,  kind: 'caves',    icon: '◉', hue: '#8d6e9f' },
  { id: 'observatory', name: 'Star Observatory', x: 980, y: 360, kind: 'observatory', icon: '★', hue: '#5b7fb8' },
  { id: 'market',   name: 'Crossroads Market', x: 2220, y: 1280, kind: 'market',   icon: '◆', hue: '#c65d8f' },
  { id: 'fort',     name: 'Briar Fort',        x: 640,  y: 2240, kind: 'fort',     icon: '♞', hue: '#9c6644' },
  { id: 'garden',   name: 'Sunken Garden',     x: 2480, y: 2180, kind: 'garden',   icon: '❀', hue: '#7fb069' },
];

export const TASKS = [
  { title: 'Meet Keeper Mira',        text: 'Walk to Havenbrook Town and meet Keeper Mira', target: 'haven',    reward: 'Vale Map' },
  { title: 'The Sun Compass',         text: 'Carry the Sun Compass to Beacon Lighthouse',   target: 'beacon',   reward: '60 coins' },
  { title: 'Letters for the Harbor',  text: 'Deliver Mira\'s letters to Saltwind Harbor',   target: 'harbor',   reward: 'Harbor Key' },
  { title: 'Spice at the Crossroads', text: 'Buy dawn spice at Crossroads Market',          target: 'market',   reward: 'Spice Pouch' },
  { title: 'Bells of the Sky Temple', text: 'Ring the dawn bells at Sky Temple',            target: 'temple',   reward: 'Sky Charm' },
  { title: 'Charts of the Stars',     text: 'Fetch star charts from the Observatory',       target: 'observatory', reward: 'Star Chart' },
  { title: 'Water from Mistral Falls',text: 'Fill the flask at Mistral Falls',              target: 'falls',    reward: 'Clear Flask' },
  { title: 'Seeds for Elder Grove',   text: 'Plant moon seeds in Elder Grove',              target: 'grove',    reward: 'Grove Blessing' },
  { title: 'The Tide Festival',       text: 'Light the festival lanterns in Sunken Garden', target: 'garden',   reward: 'Festival Crown' },
];

// Roads connect landmark ids; each road bends through a midpoint so routes feel chosen, not ruled.
export const ROADS = [
  ['haven', 'market'], ['market', 'beacon'], ['market', 'harbor'], ['haven', 'temple'],
  ['haven', 'grove'], ['haven', 'windmill'], ['windmill', 'fort'], ['windmill', 'garden'],
  ['garden', 'harbor'], ['temple', 'observatory'], ['observatory', 'falls'], ['falls', 'grove'],
  ['temple', 'caves'], ['caves', 'beacon'], ['market', 'garden'], ['grove', 'fort'],
];

export const RIVER = [
  [-80, 880], [420, 980], [900, 900], [1350, 1040], [1800, 960],
  [2250, 1080], [2700, 980], [3150, 1120], [3680, 1020],
];
export const LAKE = { x: 760, y: 760, rx: 330, ry: 210 };
export const SEA_X = 3340;

export function landmarkById(id) { return LANDMARKS.find((l) => l.id === id); }

// Deterministic scatter so every visit (and every screenshot) shows the same living valley.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function makeShells() {
  const rand = seeded(20261224);
  const shells = [];
  while (shells.length < 36) {
    const x = 180 + rand() * 3200, y = 180 + rand() * 2240;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 150)) continue;
    shells.push({ x, y, taken: false, spin: rand() * 6.28 });
  }
  return shells;
}

export function makeScatter() {
  const rand = seeded(987654);
  const trees = [], rocks = [], flowers = [], tufts = [];
  for (let i = 0; i < 900; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    const forest = x < 1100 || (y > 1750 && x < 1900);
    if (rand() < (forest ? 0.92 : 0.34)) trees.push({ x, y, s: 0.7 + rand() * 0.9, pine: y < 900 || x < 800, tone: rand() });
  }
  for (let i = 0; i < 260; i++) rocks.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, s: 0.5 + rand(), tone: rand() });
  for (let i = 0; i < 700; i++) flowers.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, c: ['#ffd166', '#ef476f', '#f8f4ec', '#b388eb'][i % 4] });
  for (let i = 0; i < 900; i++) tufts.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, s: 0.6 + rand() });
  return { trees, rocks, flowers, tufts };
}

export const NPCS = [
  { name: 'Keeper Mira', home: 'haven', color: '#e4572e' },
  { name: 'Fisher Tam', home: 'harbor', color: '#3e7cb1' },
  { name: 'Sister Lumen', home: 'temple', color: '#f2d16b' },
  { name: 'Trader Pim', home: 'market', color: '#c65d8f' },
  { name: 'Warden Ash', home: 'grove', color: '#58b368' },
  { name: 'Captain Rho', home: 'beacon', color: '#4361ee' },
];

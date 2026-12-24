// Screenshot scenes (?shot=cover|map|vehicle|complete): each stages the real game
// state — same world, same renderer — at a moment that shows the open world whole:
// character, route, landmarks, task, map, and crossing by vehicle.
import { landmarkById } from './world-data.js';
import { showBanner, showToast } from './quests.js';

export function stageShot(name, state) {
  state.t = 12.4;
  if (name === 'map') {
    // Standing in Havenbrook, gold route sweeping east to Beacon Lighthouse.
    state.player.x = 1620; state.player.y = 1420; state.player.angle = -0.4;
    state.buggy.x = 1745; state.buggy.y = 1490; state.buggy.angle = -0.4;
    state.taskIndex = 1; state.mapOpen = true; state.dayT = 0.3;
  } else if (name === 'vehicle') {
    // Driving the coastal road at golden hour toward the lighthouse.
    const beacon = landmarkById('beacon');
    state.driving = true;
    state.buggy.x = 2820; state.buggy.y = 1080; state.buggy.angle = -0.32; state.buggy.speed = 620;
    state.player.x = state.buggy.x; state.player.y = state.buggy.y; state.player.angle = -0.32;
    state.taskIndex = 1; state.dayT = 0.78;
    state.discovered.add('beacon'); state.discovered.add('caves'); state.discovered.add('market');
    showToast(state, `🚗 Coastal road → ${beacon.name}`, 99);
  } else if (name === 'complete') {
    // Bells rung at Sky Temple: banner, reward, next task already routed.
    const temple = landmarkById('temple');
    state.player.x = temple.x - 60; state.player.y = temple.y + 360; state.player.angle = -1.2;
    state.buggy.x = temple.x + 260; state.buggy.y = temple.y + 390; state.buggy.angle = 0.5;
    state.taskIndex = 5; state.coins = 420; state.shellsGot = 21; state.dayT = 0.22;
    for (const id of ['temple', 'observatory', 'beacon', 'caves']) state.discovered.add(id);
    showBanner(state, '✓ TASK COMPLETE: Bells of the Sky Temple',
      'Reward: Sky Charm + 60 coins  →  Next: Fetch star charts from the Observatory', 99);
  } else {
    // Cover: traveller and buggy on the Havenbrook road, town behind, route ahead.
    state.player.x = 1960; state.player.y = 1160; state.player.angle = -0.25; state.player.moving = true; state.player.walk = 2.2;
    state.buggy.x = 2070; state.buggy.y = 1220; state.buggy.angle = -0.25;
    state.taskIndex = 1; state.dayT = 0.34;
    showToast(state, '✦ Discovered Crossroads Market  (7/12)', 99);
    state.discovered.add('market');
  }
  return state;
}

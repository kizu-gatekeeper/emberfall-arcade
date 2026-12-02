// Screenshot scenes: fixed, seeded setups so each shot is a real render of
// the game's own code at a chosen moment. ?shot=start|play|wave|over&seed=N
import { ITEM_KIND } from './world.js';

function placeItems(world, specs) {
  world.items = specs.map((spec) => ({
    kind: spec.kind,
    x: spec.x,
    y: spec.y,
    vy: 120,
    sway: 12,
    swayPhase: spec.x * 0.01,
    radius: spec.kind === ITEM_KIND.CINDER ? 17 : 13,
    spin: spec.x * 0.05,
  }));
}

export function applyShot(world, shot, seed) {
  world.reset();
  if (shot === 'start') {
    // Title screen over a quiet sky: a few embers drifting, keeper centred.
    placeItems(world, [
      { kind: ITEM_KIND.EMBER, x: 180, y: 150 },
      { kind: ITEM_KIND.EMBER, x: 700, y: 110 },
      { kind: ITEM_KIND.WISP, x: 480, y: 200 },
      { kind: ITEM_KIND.EMBER, x: 820, y: 260 },
    ]);
    return 'title';
  }
  if (shot === 'play') {
    // Mid-game, wave 2, a healthy combo and the keeper mid-catch.
    world.wave = 2;
    world.score = 1240;
    world.combo = 9;
    world.catches = 21;
    world.waveCatches = 6;
    world.playerX = world.width * 0.52;
    placeItems(world, [
      { kind: ITEM_KIND.EMBER, x: 500, y: 420 },
      { kind: ITEM_KIND.EMBER, x: 350, y: 300 },
      { kind: ITEM_KIND.WISP, x: 640, y: 240 },
      { kind: ITEM_KIND.CINDER, x: 760, y: 360 },
      { kind: ITEM_KIND.EMBER, x: 210, y: 180 },
      { kind: ITEM_KIND.EMBER, x: 880, y: 150 },
    ]);
    world.burst(500, 430, '#ffb52e', 10);
    world.addFloater(500, 400, '+20', '#ffb52e');
    return 'playing';
  }
  if (shot === 'wave') {
    // Wave 5: the sky is busy, one lantern lost, combo burning hot.
    world.wave = 5;
    world.score = 4860;
    world.combo = 17;
    world.catches = 58;
    world.waveCatches = 3;
    world.lives = 2;
    world.playerX = world.width * 0.38;
    world.waveBanner = 2.0;
    placeItems(world, [
      { kind: ITEM_KIND.EMBER, x: 360, y: 400 },
      { kind: ITEM_KIND.EMBER, x: 480, y: 300 },
      { kind: ITEM_KIND.CINDER, x: 560, y: 220 },
      { kind: ITEM_KIND.CINDER, x: 700, y: 420 },
      { kind: ITEM_KIND.WISP, x: 240, y: 260 },
      { kind: ITEM_KIND.EMBER, x: 820, y: 200 },
      { kind: ITEM_KIND.HEART, x: 620, y: 140 },
      { kind: ITEM_KIND.EMBER, x: 120, y: 330 },
    ]);
    world.addFloater(360, 380, '+30 BRAVE!', '#ffb52e');
    return 'playing';
  }
  if (shot === 'over') {
    // Game over: final score on the board, one ember still falling.
    world.wave = 4;
    world.score = 3120;
    world.catches = 41;
    world.bestCombo = 12;
    world.lives = 0;
    placeItems(world, [
      { kind: ITEM_KIND.EMBER, x: 300, y: 200 },
      { kind: ITEM_KIND.CINDER, x: 660, y: 300 },
    ]);
    return 'over';
  }
  return null;
}

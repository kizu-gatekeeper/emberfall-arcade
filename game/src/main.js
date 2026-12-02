// Emberfall: the loop, the state machine and the score that ties it together.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { applyShot } from './shots.js';

const BEST_KEY = 'emberfall-best-score';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const input = new Input(canvas);
const sounds = new SoundBank();

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch (error) {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch (error) {
    // A browser that blocks storage still plays fine.
  }
}

function fitCanvas() {
  const width = Math.max(640, window.innerWidth);
  const height = Math.max(480, window.innerHeight);
  renderer.resize(width, height);
  return { width, height };
}

function main() {
  const { width, height } = fitCanvas();
  window.addEventListener('resize', () => {
    const size = fitCanvas();
    world.width = size.width;
    world.height = size.height;
    world.groundLine = size.height - CONFIG.groundHeight;
    world.playerY = size.height - CONFIG.groundHeight - CONFIG.playerHeight / 2;
  });

  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || '20261202');
  const world = new World(width, height, seed);
  let best = readBest();
  let mode = 'title';
  let frozen = false;

  // Screenshot scenes freeze the world at a chosen moment: the frame the
  // browser captures is the game itself, rendered by its own code.
  const shot = params.get('shot');
  if (shot) {
    const shotMode = applyShot(world, shot, seed);
    if (shotMode) {
      mode = shotMode;
      frozen = true;
      if (shot === 'over') best = Math.max(best, world.score);
    }
  }

  let lastTime = performance.now();

  function playEventSound(event) {
    if (event === 'catch') sounds.catchChime(world.multiplier());
    if (event === 'wisp') sounds.wispChime();
    if (event === 'heart') sounds.heartChime();
    if (event === 'hurt') sounds.hurtThud();
    if (event === 'wave') sounds.waveHorn();
  }

  function frame(now) {
    const delta = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    input.consume();

    if (input.pressedMute) {
      sounds.muted = !sounds.muted;
    }

    if (mode === 'title') {
      world.time += delta;
      if (input.pressedStart) {
        sounds.ensure();
        world.reset();
        mode = 'playing';
      }
    } else if (mode === 'playing') {
      if (input.pressedPause) {
        mode = 'paused';
      } else if (!frozen) {
        const event = world.update(
          delta,
          input.moveDirection(),
          input.mouseX,
          input.mouseActive,
          input.pressedDash,
        );
        playEventSound(event);
        if (event === 'gameover') {
          sounds.gameOverDirge();
          best = Math.max(best, world.score);
          saveBest(best);
          mode = 'over';
        }
      } else {
        world.time += delta * 0.2;
      }
    } else if (mode === 'paused') {
      if (input.pressedPause || input.pressedStart) mode = 'playing';
    } else if (mode === 'over') {
      world.time += delta;
      if (input.pressedRestart || input.pressedStart) {
        sounds.ensure();
        world.reset();
        mode = 'playing';
      }
    }

    renderer.drawWorld(world, mode, best);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

main();

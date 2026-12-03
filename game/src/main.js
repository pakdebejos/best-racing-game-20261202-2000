// Boot + game loop. One clear job: wire canvas, input, world and render
// together; own the clock and the start/restart keys.
import { VIEW } from './config.js';
import { makeInput } from './input.js';
import { makeWorld, step } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w; canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const input = makeInput();
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
let world = makeWorld(seed);

const shot = params.get('shot');
if (shot) {
  applyShot(world, shot);
  render(ctx, world);
  window.__shotReady = true;
} else {
  addEventListener('keydown', (e) => {
    if (e.code === 'Enter' && world.state === 'title') world.state = 'race';
    if (e.code === 'KeyR' && world.state === 'finished') {
      world = makeWorld(seed);
      world.state = 'race';
    }
  });
  canvas.addEventListener('click', () => {
    if (world.state === 'title') world.state = 'race';
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(world, input, dt);
    render(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

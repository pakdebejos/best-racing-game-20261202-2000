// Race world: track curve, traffic, laps, collisions. One clear job —
// all state and rules live here; render.js only reads.
import { THEME } from './config.js';
import { makeRng } from './random.js';

export function curveAt(d) {
  // The track's lateral offset (metres) at distance d: three long sine
  // waves layered so straights, sweepers and one tight bend alternate.
  return 26 * Math.sin(d * 0.0016) + 15 * Math.sin(d * 0.0043 + 1.7) + 6 * Math.sin(d * 0.011 + 0.4);
}

export function makeWorld(seed) {
  const rng = makeRng(seed);
  const total = THEME.laps * THEME.lapLength;
  const traffic = [];
  let d = 260;
  let i = 0;
  while (d < total - 160) {
    const lane = [-0.62, -0.21, 0.21, 0.62][Math.floor(rng() * 4)];
    traffic.push({
      dist: d, lane, speed: 96 + rng() * 54,
      color: THEME.traffic[i % THEME.traffic.length], passed: false,
    });
    d += 170 + rng() * 190;
    i++;
  }
  const scenery = [];
  for (let s = 40; s < total; s += 47 + Math.floor(rng() * 30)) {
    scenery.push({ dist: s, side: rng() < 0.5 ? -1 : 1, off: 8.5 + rng() * 7, kind: Math.floor(rng() * 3) });
  }
  return {
    state: 'title', dist: 0, speed: 0, playerX: 0, time: 0,
    traffic, scenery, overtakes: 0, crashes: 0, finalTime: 0, seed,
  };
}

export function lapOf(w) {
  return Math.min(THEME.laps, Math.floor(w.dist / THEME.lapLength) + 1);
}

export function step(w, input, dt) {
  if (w.state !== 'race') return;
  w.time += dt;
  const T = THEME;
  if (input.up) w.speed += T.accel * dt;
  else if (input.down) w.speed -= T.brake * dt;
  else w.speed -= T.drag * dt * (w.speed > 0 ? 1 : 0);
  const offroad = Math.abs(w.playerX) > 1.0;
  const cap = offroad ? 88 : T.topSpeed;
  w.speed = Math.max(0, Math.min(cap, w.speed));
  // Steering: the road's curve drags the car outward as speed rises.
  const curvePush = (curveAt(w.dist + 30) - curveAt(w.dist)) * 0.028 * (w.speed / 120);
  let steer = 0;
  if (input.left) steer -= 1;
  if (input.right) steer += 1;
  w.playerX += (steer * T.grip * (0.35 + w.speed / T.topSpeed) + curvePush) * dt;
  w.playerX = Math.max(-1.45, Math.min(1.45, w.playerX));
  const prev = w.dist;
  w.dist += (w.speed / 3.6) * dt;
  // Traffic: passing scores, touching costs speed.
  for (const car of w.traffic) {
    if (!car.passed && car.dist < w.dist - 6) { car.passed = true; w.overtakes++; }
    if (Math.abs(car.dist - w.dist) < 13 && Math.abs(car.lane - w.playerX) < 0.34 && w.speed > car.speed) {
      w.speed = Math.min(w.speed, car.speed * 0.55);
      w.crashes++;
      w.playerX += (w.playerX <= car.lane ? -0.22 : 0.22);
    }
  }
  if (w.dist >= T.laps * T.lapLength && prev < T.laps * T.lapLength) {
    w.state = 'finished';
    w.finalTime = w.time;
  }
}

export function fmtTime(t) {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

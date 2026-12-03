// Rendering. One clear job: draw the world (pseudo-3D road, cars, HUD,
// title and finish screens) onto the canvas; no state changes here.
import { THEME as T, VIEW } from './config.js';
import { curveAt, lapOf, fmtTime } from './world.js';

const W = VIEW.w, H = VIEW.h, HOR = VIEW.horizon;
const ZNEAR = 6, ROAD_HALF = 5.2;

function pOf(d) { return (ZNEAR / d - 0.035) / 0.965; }   // depth -> 0..1 (1 = near)
function dOf(p) { return ZNEAR / (0.035 + 0.965 * p); }    // 0..1 -> metres ahead
function scaleAt(d) { return 330 / d; }                     // px per metre

function drawCar(ctx, x, yBase, wPx, color, trim, isPlayer) {
  const hPx = wPx * 0.92;
  const y = yBase - hPx;
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath(); ctx.ellipse(x, yBase + hPx * 0.04, wPx * 0.52, hPx * 0.13, 0, 0, 7); ctx.fill();
  // wheels
  ctx.fillStyle = '#14151a';
  const ww = wPx * 0.16, wh = hPx * 0.30;
  ctx.fillRect(x - wPx * 0.52, y + hPx * 0.52, ww, wh);
  ctx.fillRect(x + wPx * 0.52 - ww, y + hPx * 0.52, ww, wh);
  ctx.fillRect(x - wPx * 0.52, y + hPx * 0.08, ww, wh * 0.8);
  ctx.fillRect(x + wPx * 0.52 - ww, y + hPx * 0.08, ww, wh * 0.8);
  // body
  ctx.fillStyle = color;
  roundRect(ctx, x - wPx / 2, y, wPx, hPx, wPx * 0.16); ctx.fill();
  // nose taper
  ctx.beginPath();
  ctx.moveTo(x - wPx * 0.36, y + hPx * 0.10);
  ctx.lineTo(x + wPx * 0.36, y + hPx * 0.10);
  ctx.lineTo(x + wPx * 0.28, y - hPx * 0.05);
  ctx.lineTo(x - wPx * 0.28, y - hPx * 0.05);
  ctx.closePath(); ctx.fill();
  // windshield + roof
  ctx.fillStyle = '#1c2733';
  roundRect(ctx, x - wPx * 0.33, y + hPx * 0.30, wPx * 0.66, hPx * 0.20, 5); ctx.fill();
  ctx.fillStyle = trim;
  roundRect(ctx, x - wPx * 0.30, y + hPx * 0.52, wPx * 0.60, hPx * 0.30, 5); ctx.fill();
  // racing stripe
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x - wPx * 0.07, y - hPx * 0.04, wPx * 0.14, hPx * 0.98);
  // mirrors + rear spoiler
  ctx.fillStyle = trim;
  ctx.fillRect(x - wPx * 0.60, y + hPx * 0.30, wPx * 0.12, hPx * 0.07);
  ctx.fillRect(x + wPx * 0.48, y + hPx * 0.30, wPx * 0.12, hPx * 0.07);
  ctx.fillRect(x - wPx * 0.56, y + hPx * 0.97, wPx * 1.12, hPx * 0.09);
  // rear lights
  ctx.fillStyle = '#ff3b30';
  ctx.fillRect(x - wPx * 0.40, y + hPx * 0.88, wPx * 0.18, hPx * 0.07);
  ctx.fillRect(x + wPx * 0.22, y + hPx * 0.88, wPx * 0.18, hPx * 0.07);
  if (isPlayer) {
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${Math.round(wPx * 0.20)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('7', x, y + hPx * 0.76);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPalm(ctx, x, yBase, s, tone) {
  ctx.strokeStyle = tone;
  ctx.lineWidth = Math.max(2, s * 0.16);
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.quadraticCurveTo(x + s * 0.2, yBase - s * 0.8, x + s * 0.34, yBase - s * 1.25); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, s * 0.10);
  const tx = x + s * 0.34, ty = yBase - s * 1.25;
  for (const a of [-2.6, -1.9, -1.2, -0.5, 0.15]) {
    ctx.beginPath(); ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.5, ty + Math.sin(a) * s * 0.4 - s * 0.12,
                         tx + Math.cos(a) * s * 0.85, ty + Math.sin(a) * s * 0.62 + s * 0.18);
    ctx.stroke();
  }
}

export function render(ctx, w) {
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, HOR + 40);
  sky.addColorStop(0, T.skyTop); sky.addColorStop(0.55, T.skyMid); sky.addColorStop(1, T.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HOR + 40);
  // sun + mountains
  ctx.fillStyle = T.sun;
  ctx.beginPath(); ctx.arc(W * 0.70, HOR - 104, 44, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(46,26,71,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, HOR);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, HOR - 26 - 34 * Math.abs(Math.sin(x * 0.011 + 2)));
  ctx.lineTo(W, HOR); ctx.closePath(); ctx.fill();

  const camX = curveAt(w.dist) + w.playerX * ROAD_HALF;
  // road rows, far to near
  for (let y = H - 1; y >= HOR; y--) {
    const p = (y - HOR) / (H - HOR);
    const d = dOf(p);
    const sc = scaleAt(d);
    const cx = W / 2 + (curveAt(w.dist + d) - camX) * sc;
    const half = ROAD_HALF * sc;
    const seg = Math.floor((w.dist + d) / 12);
    ctx.fillStyle = seg % 2 ? T.ground : T.groundAlt;
    ctx.fillRect(0, y, W, 1);
    ctx.fillStyle = seg % 2 ? T.kerbA : T.kerbB;
    ctx.fillRect(cx - half - half * 0.10, y, half * 0.10, 1);
    ctx.fillRect(cx + half, y, half * 0.10, 1);
    ctx.fillStyle = T.road;
    ctx.fillRect(cx - half, y, half * 2, 1);
    // start/finish checker band at lap boundaries
    const intoLap = (w.dist + d) % T.lapLength;
    if (intoLap < 9) {
      const cell = Math.floor((w.dist + d) / 3) % 2;
      ctx.fillStyle = cell ? '#111' : '#f5f2ea';
      ctx.fillRect(cx - half, y, half, 1);
      ctx.fillStyle = cell ? '#f5f2ea' : '#111';
      ctx.fillRect(cx, y, half, 1);
    } else if (Math.floor((w.dist + d) / 24) % 2 === 0) {
      ctx.fillStyle = T.roadLine;
      for (const laneX of [-ROAD_HALF / 3, ROAD_HALF / 3]) {
        const lx = cx + laneX * sc;
        ctx.fillRect(lx - Math.max(1, sc * 0.07), y, Math.max(2, sc * 0.14), 1);
      }
    }
    ctx.fillStyle = T.roadEdge;
    ctx.fillRect(cx - half - 2, y, Math.max(1, sc * 0.05), 1);
    ctx.fillRect(cx + half + 2 - Math.max(1, sc * 0.05), y, Math.max(1, sc * 0.05), 1);
  }
  // scenery, far to near
  const vis = w.scenery.filter(s => s.dist > w.dist + 4 && s.dist < w.dist + 175)
    .sort((a, b) => b.dist - a.dist);
  for (const s of vis) {
    const d = s.dist - w.dist;
    const sc = scaleAt(d);
    const x = W / 2 + (curveAt(s.dist) + s.side * s.off - camX) * sc;
    const y = HOR + (H - HOR) * pOf(d);
    if (T.scenery === 'palm') drawPalm(ctx, x, y, sc * 2.6, '#4a3220');
    else { ctx.fillStyle = '#4a3220'; ctx.fillRect(x - sc * 0.1, y - sc * 2.2, sc * 0.2, sc * 2.2); }
  }
  // traffic, far to near
  const cars = w.traffic.filter(c => c.dist > w.dist + 2 && c.dist < w.dist + 175)
    .sort((a, b) => b.dist - a.dist);
  for (const car of cars) {
    const d = car.dist - w.dist;
    const sc = scaleAt(d);
    const x = W / 2 + (curveAt(car.dist) + car.lane * ROAD_HALF - camX) * sc;
    const y = HOR + (H - HOR) * pOf(d);
    drawCar(ctx, x, y, 1.8 * sc, car.color, '#22242c', false);
  }
  // player
  const px = W / 2 + w.playerX * ROAD_HALF * scaleAt(ZNEAR) * 0.45;
  drawCar(ctx, px, H - 30, 128, T.player, T.playerTrim, true);
  drawHud(ctx, w);
  if (w.state === 'title') drawTitle(ctx, w);
  if (w.state === 'finished') drawFinish(ctx, w);
}

function panel(ctx, x, y, wPx, hPx) {
  ctx.fillStyle = 'rgba(12,10,18,0.62)';
  roundRect(ctx, x, y, wPx, hPx, 12); ctx.fill();
}

function drawHud(ctx, w) {
  ctx.textAlign = 'left';
  panel(ctx, 24, 20, 218, 84);
  ctx.fillStyle = '#fff';
  ctx.font = '700 34px system-ui';
  ctx.fillText(`LAP ${lapOf(w)}/${T.laps}`, 44, 62);
  ctx.font = '500 20px system-ui'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText(`POS ${Math.max(1, 6 - Math.min(5, w.overtakes))}/6`, 44, 92);
  panel(ctx, W - 262, 20, 238, 84);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff'; ctx.font = '700 40px system-ui';
  ctx.fillText(`${Math.round(w.speed)}`, W - 108, 66);
  ctx.font = '600 19px system-ui'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('km/h', W - 40, 66);
  ctx.font = '500 20px system-ui'; ctx.fillStyle = '#fff';
  ctx.fillText(fmtTime(w.time), W - 40, 94);
  // progress bar
  const total = T.laps * T.lapLength;
  ctx.fillStyle = 'rgba(12,10,18,0.62)'; ctx.fillRect(W / 2 - 210, H - 30, 420, 10);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(W / 2 - 210, H - 30, 420 * Math.min(1, w.dist / total), 10);
  ctx.fillStyle = '#fff';
  for (let i = 1; i < T.laps; i++) ctx.fillRect(W / 2 - 210 + 420 * (i / T.laps) - 1, H - 33, 2, 16);
}

function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(10,6,16,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a'; ctx.font = '800 74px system-ui';
  ctx.fillText(T.name, W / 2, 150);
  ctx.fillStyle = '#fff'; ctx.font = '500 26px system-ui';
  ctx.fillText(`${T.laps} laps · dodge the traffic · mind the bends`, W / 2, 196);
  ctx.font = '600 24px system-ui'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Arrows / WASD to drive — press ENTER to start', W / 2, H - 120);
}

function drawFinish(ctx, w) {
  ctx.fillStyle = 'rgba(10,6,16,0.45)'; ctx.fillRect(0, 0, W, H);
  // checkered banner
  const bw = 560, bh = 64, bx = W / 2 - bw / 2, by = 108;
  for (let i = 0; i < 28; i++) for (let j = 0; j < 3; j++) {
    ctx.fillStyle = (i + j) % 2 ? '#111' : '#f5f2ea';
    ctx.fillRect(bx + i * 20, by + j * 21, 20, 21);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a'; ctx.font = '800 64px system-ui';
  ctx.fillText('FINISH!', W / 2, 248);
  ctx.fillStyle = '#fff'; ctx.font = '600 34px system-ui';
  ctx.fillText(`Final time ${fmtTime(w.finalTime)} · ${w.overtakes} overtakes`, W / 2, 302);
  ctx.font = '500 22px system-ui'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Press R to race again', W / 2, 344);
}

// Staged screenshot scenes behind ?shot=start|play|end. Each one sets a
// deterministic mid-story state on the real world, so the screenshots are
// honest renders of the game's own code.
import { THEME } from './config.js';

export function applyShot(w, name) {
  if (name === 'start') {
    w.state = 'title';
    w.dist = 2; w.speed = 0; w.playerX = 0;
  } else if (name === 'play') {
    w.state = 'race';
    w.dist = THEME.lapLength + 2050;
    w.speed = 203; w.playerX = 0.34; w.time = 97.4; w.overtakes = 3;
    // staged rivals on the racing line ahead, so the shot shows the duel
    w.traffic.push(
      { dist: w.dist + 24, lane: -0.40, speed: 120, color: '#3fa7d6', passed: false },
      { dist: w.dist + 46, lane: 0.38, speed: 110, color: '#ee6c4d', passed: false },
    );
  } else if (name === 'end') {
    w.state = 'finished';
    w.dist = THEME.laps * THEME.lapLength - 30;
    w.speed = 164; w.playerX = -0.12; w.time = 227.2; w.overtakes = 9;
    w.finalTime = 227.2;
  }
}

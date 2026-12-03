// Keyboard input. One clear job: track which keys are held and expose
// them as a small state object the world step reads.
export function makeInput() {
  const keys = { left: false, right: false, up: false, down: false };
  const map = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  };
  addEventListener('keydown', (e) => {
    const k = map[e.code];
    if (k) { keys[k] = true; e.preventDefault(); }
  });
  addEventListener('keyup', (e) => {
    const k = map[e.code];
    if (k) { keys[k] = false; e.preventDefault(); }
  });
  return keys;
}

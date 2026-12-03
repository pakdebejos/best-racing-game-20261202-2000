// Theme + tuning for this variant. One clear job: every number and colour
// the rest of the game reads lives here.
export const THEME = {
  name: 'COASTAL RALLY',
  skyTop: '#3a7bd5', skyMid: '#7ec8e3', skyLow: '#f7e8c3', sun: '#fff3b0',
  ground: '#d9b77c', groundAlt: '#e2c48c',
  road: '#4a4a52', roadEdge: '#f5f2ea', roadLine: '#ffffff',
  kerbA: '#2277cc', kerbB: '#f5f2ea',
  player: '#e33f4e', playerTrim: '#20222b',
  traffic: ['#3fa7d6', '#ee6c4d', '#98c379', '#c678dd', '#e5e8ea'],
  scenery: 'palm',
  laps: 3, lapLength: 2800,        // metres per lap
  topSpeed: 238,                   // km/h
  accel: 58, brake: 130, drag: 26, // km/h per second
  grip: 2.9,                       // lateral responsiveness
};
export const VIEW = { w: 1280, h: 720, horizon: 250 };

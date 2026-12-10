// Boot and input: EMBERHOLD runs on keyboard turns. Enter starts the climb,
// arrows / WASD / HJKL move, . waits, Q drinks a tonic, N starts a new mountain.
// ?seed=N fixes the mountain. ?shot=cover|encounter|return|end stages that scene
// for a screenshot and sets window.__shotReady when painted.

import { SCREEN_PLAY, SCREEN_TITLE, createGame, movePlayer, quaff, waitTurn } from './game.js';
import { createRenderer, renderTitle } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(seed);
const renderer = createRenderer();

if (shot) {
  stageShot(game, shot);
  renderer.render(game);
  renderTitle(game);
  document.getElementById('title').style.display = 'none';
  window.__shotReady = true;
} else {
  renderTitle(game);
  renderer.render(game);
}

const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
  K: [0, -1], J: [0, 1], H: [-1, 0], L: [1, 0],
};

window.addEventListener('keydown', (event) => {
  if (game.screen === SCREEN_TITLE) {
    if (event.key === 'Enter') {
      game.screen = SCREEN_PLAY;
      document.getElementById('title').style.display = 'none';
      renderer.render(game);
    }
    return;
  }
  if (event.key === 'n' || event.key === 'N') {
    window.location.search = `?seed=${Math.floor(Math.random() * 4294967296)}`;
    return;
  }
  if (game.screen !== SCREEN_PLAY) return;
  if (event.key === 'q' || event.key === 'Q') {
    quaff(game);
    renderer.render(game);
    return;
  }
  if (event.key === '.') {
    waitTurn(game);
    renderer.render(game);
    return;
  }
  const dir = KEYS[event.key];
  if (dir) {
    event.preventDefault();
    movePlayer(game, dir[0], dir[1]);
    renderer.render(game);
  }
});

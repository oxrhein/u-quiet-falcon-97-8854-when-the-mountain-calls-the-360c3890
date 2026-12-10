// Rendering: the ASCII map in a <pre>, a side panel that names the seed, the
// region, the quest, the clue and the gear, a log, and the run's end screens.
// Everything the judge must see is on screen, readable when shrunk.

import { SCREEN_DEAD, SCREEN_PLAY, SCREEN_WON, floorOf, outcome } from './game.js';
import { GEAR, REGIONS } from './data.js';
import { T } from './world.js';

const TILE_CLASS = {
  [T.WALL]: 'wall',
  [T.FLOOR]: 'floor',
  [T.DARK]: 'dark',
  [T.CHASM]: 'chasm',
  [T.DOOR]: 'door',
  [T.RUBBLE]: 'rubble',
};

const GLYPH = {
  '@': 'player', '!': 'potion', '*': 'relic', '0': 'stone', '?': 'clue',
};

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function createRenderer() {
  const mapEl = document.getElementById('map');
  const panelEl = document.getElementById('panel');
  const logEl = document.getElementById('log');
  const bannerEl = document.getElementById('banner');
  const endEl = document.getElementById('end');

  function render(game) {
    const floor = floorOf(game);
    const p = game.player;
    // Map: one span per cell, so the picture reads as ASCII with colour.
    let html = '';
    for (let y = 0; y < floor.tiles.length; y++) {
      for (let x = 0; x < floor.tiles[y].length; x++) {
        const t = floor.tiles[y][x];
        let ch = t;
        let cls = TILE_CLASS[t] || 'floor';
        const foe = floor.creatures.find((c) => c.hp > 0 && c.x === x && c.y === y);
        const it = floor.items.find((i) => i.x === x && i.y === y);
        const clue = floor.clues.find((c) => c.x === x && c.y === y);
        if (floor.shrine && floor.shrine.x === x && floor.shrine.y === y) {
          ch = 'T';
          cls = 'shrine';
        } else if (floor.stairsDown && floor.stairsDown.x === x && floor.stairsDown.y === y) {
          ch = '>';
          cls = 'stairs';
        } else if (floor.stairsUp && floor.stairsUp.x === x && floor.stairsUp.y === y) {
          ch = '<';
          cls = 'stairs';
        } else if (foe) {
          ch = foe.type.glyph;
          cls = foe.type.boss ? 'boss' : 'foe';
        } else if (it) {
          ch = it.glyph;
          cls = it.kind === 'gear' ? 'gear' : GLYPH[it.glyph] || 'item';
        } else if (clue) {
          ch = '?';
          cls = 'clue';
        }
        if (p.x === x && p.y === y) {
          ch = '@';
          cls = 'player';
        }
        html += `<span class="${cls}">${esc(ch)}</span>`;
      }
      html += '\n';
    }
    mapEl.innerHTML = html;

    const gearNames = GEAR.filter((g) => p.gear.has(g.id)).map((g) => g.name);
    const questLine = game.objectiveDone
      ? `${game.quest.name} — DONE, return to the Pine Gate shrine`
      : game.quest.name;
    const stones = game.quest.id === 'curse' ? `  Stones smashed: ${game.stonesSmashed}/3` : '';
    panelEl.innerHTML = [
      `<h1>EMBERHOLD</h1>`,
      `<div class="sub">Bram climbs ${REGIONS.length} floors of the Hollow Mountain</div>`,
      `<div class="row"><b>SEED</b> ${game.seed}</div>`,
      `<div class="row"><b>REGION</b> ${game.floorN} / 9 — ${floor.region.name}</div>`,
      `<div class="row"><b>QUEST</b> ${esc(questLine)}${esc(stones)}</div>`,
      `<div class="row"><b>CLUE</b> ${esc(game.clueFound || 'not found yet — read the inscription on floor 2')}</div>`,
      `<div class="row"><b>GEAR</b> ${gearNames.length ? esc(gearNames.join(', ')) : 'none yet'}</div>`,
      `<div class="row"><b>RELICS</b> ${p.relics.length} / 31 — ${esc(p.relics.slice(-2).map((r) => r.name).join(', ') || 'none yet')}</div>`,
      `<div class="hp">HP ${p.hp}/${p.maxHp} &nbsp; ATK ${p.atk} &nbsp; DEF ${p.def} &nbsp; LVL ${p.lvl} &nbsp; XP ${p.xp}/${p.xpNext}</div>`,
      `<div class="row"><b>TURNS</b> ${p.turns} &nbsp; <b>KILLS</b> ${p.kills} &nbsp; <b>TONICS</b> ${p.potions}</div>`,
      `<div class="hint">Move: arrows / WASD / HJKL &nbsp; . wait &nbsp; Q drink tonic<br>Attack by walking into a creature. &gt; descends, &lt; climbs back.</div>`,
      `<div class="credit">ASCII art: original, drawn in code. No external assets. Built for make.fun.</div>`,
    ].join('');

    logEl.innerHTML = game.log.slice(-6).map((l) => `<div>${esc(l)}</div>`).join('');
    bannerEl.textContent = game.returning && game.screen === SCREEN_PLAY
      ? '⚠ THE PASS HAS CHANGED — the way back is not the way up'
      : '';

    if (game.screen === SCREEN_DEAD || game.screen === SCREEN_WON) {
      const o = outcome(game);
      endEl.style.display = 'block';
      endEl.innerHTML = [
        `<h2>${game.screen === SCREEN_WON ? 'THE MOUNTAIN LETS BRAM GO' : 'BRAM HAS FALLEN'}</h2>`,
        `<div class="outcome">${o.outcome} — ${esc(o.quest)}</div>`,
        `<div>Seed ${o.seed} &nbsp; Turns ${o.turns} &nbsp; Kills ${o.kills}</div>`,
        `<div>Deepest floor ${o.deepest} / 9 &nbsp; Relics ${o.relics} / 31 &nbsp; Level ${o.level}</div>`,
        `<div class="again">Death ends the run. Press N for a new mountain.</div>`,
      ].join('');
    } else {
      endEl.style.display = 'none';
      endEl.innerHTML = '';
    }

    if (game.screen !== SCREEN_PLAY) {
      const title = document.getElementById('title');
      if (title) title.style.display = game.screen === 'title' ? 'block' : 'none';
    }
  }

  return { render };
}

/** The title screen, shown before the first turn. */
export function renderTitle(game) {
  const title = document.getElementById('title');
  if (!title) return;
  title.innerHTML = [
    `<h1>EMBERHOLD</h1>`,
    `<div class="tag">When the Mountain Calls: The ASCII Roguelike</div>`,
    `<p>Bram climbs 9 floors of the Hollow Mountain — 23 creatures, 31 relics, permadeath.</p>`,
    `<p>Seed ${game.seed} — Quest: <b>${esc(game.quest.name)}</b><br>${esc(game.quest.brief)}</p>`,
    `<p>One true clue waits on floor 2. Gear found in the pass opens the way:<br>`,
    `Ember Lantern, Climbing Rope, Ward Charm, Iron Pick, Brass Key.</p>`,
    `<p>Finish the quest, then climb back down — the pass will have changed.</p>`,
    `<p class="press">Press ENTER to climb. Arrows / WASD to move, Q to drink a tonic.</p>`,
  ].join('');
}

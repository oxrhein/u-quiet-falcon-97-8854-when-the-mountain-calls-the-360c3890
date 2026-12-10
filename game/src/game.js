// Game state and turn logic: one keyboard turn at a time, bump to attack,
// gear that gates terrain, one quest per seed, permadeath, and a changed pass
// on the way back down.

import { CREATURES, GEAR, QUESTS, REGIONS } from './data.js';
import { buildFloor, changePass, T } from './world.js';
import { createRandom } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DEAD = 'dead';
export const SCREEN_WON = 'won';

function terrainAt(floor, x, y) {
  if (y < 0 || y >= floor.tiles.length || x < 0 || x >= floor.tiles[0].length) return T.WALL;
  return floor.tiles[y][x];
}

export function createGame(seed) {
  const rng = createRandom(seed);
  const quest = QUESTS[seed % QUESTS.length];
  const floors = new Map();
  for (let n = 1; n <= 9; n++) floors.set(n, buildFloor(n, rng, quest));

  const game = {
    seed,
    quest,
    floors,
    rng,
    floorN: 1,
    screen: SCREEN_TITLE,
    returning: false,
    objectiveDone: false,
    stonesSmashed: 0,
    clueFound: null,
    rooted: 0,
    deepest: 1,
    log: [],
    player: {
      x: 0, y: 0, hp: 40, maxHp: 40, atk: 6, def: 1,
      lvl: 1, xp: 0, xpNext: 10, potions: 2,
      gear: new Set(), relics: [], kills: 0, turns: 0, sight: 5, healOnKill: 0,
    },
  };
  const start = floors.get(1).rooms[0];
  game.player.x = start.x + Math.floor(start.w / 2);
  game.player.y = start.y + Math.floor(start.h / 2);
  say(game, `Seed ${seed} — ${quest.name}. ${quest.brief}`);
  say(game, 'The mountain calls. Climb: arrows or WASD. Q drinks a tonic. . waits.');
  return game;
}

export function floorOf(game) {
  return game.floors.get(game.floorN);
}

export function say(game, text) {
  game.log.push(text);
  if (game.log.length > 40) game.log.shift();
}

export function hasGear(game, id) {
  return game.player.gear.has(id);
}

function xpForKill(creature) {
  return creature.type.boss ? 25 : 3 + Math.floor(creature.maxHp / 4);
}

function gainXp(game, amount) {
  const p = game.player;
  p.xp += amount * (p.relics.some((r) => r.effect === 'xp') ? 2 : 1);
  while (p.xp >= p.xpNext) {
    p.xp -= p.xpNext;
    p.lvl += 1;
    p.xpNext = 10 + p.lvl * 5;
    p.maxHp += 4;
    p.hp = Math.min(p.maxHp, p.hp + 4);
    p.atk += 1;
    say(game, `Level ${p.lvl}! +4 max HP, +1 attack.`);
  }
}

function applyRelic(game, relic) {
  const p = game.player;
  p.relics.push(relic);
  if (relic.effect === 'atk') p.atk += relic.value;
  if (relic.effect === 'def') p.def += relic.value;
  if (relic.effect === 'maxhp') {
    p.maxHp += relic.value;
    p.hp = Math.min(p.maxHp, p.hp + relic.value);
  }
  if (relic.effect === 'heal') p.healOnKill += relic.value;
  if (relic.effect === 'sight') p.sight += relic.value;
  say(game, `Relic: ${relic.name} — ${relic.text}.`);
}

function finishObjective(game, what) {
  game.objectiveDone = true;
  game.returning = true;
  say(game, `${what} The pass groans behind you — THE PASS HAS CHANGED. Get back to the Pine Gate shrine.`);
}

function creatureAt(floor, x, y) {
  return floor.creatures.find((c) => c.hp > 0 && c.x === x && c.y === y);
}

function itemAt(floor, x, y) {
  return floor.items.find((it) => it.x === x && it.y === y);
}

function clueAt(floor, x, y) {
  return floor.clues.find((c) => c.x === x && c.y === y);
}

function canEnter(game, floor, x, y) {
  const t = terrainAt(floor, x, y);
  if (t === T.WALL) return { ok: false, why: null };
  if (t === T.DARK && !hasGear(game, 'lantern')) {
    return { ok: false, why: 'Dark ground swallows the way — you need the Ember Lantern (floor 2).' };
  }
  if (t === T.CHASM && !hasGear(game, 'rope')) {
    return { ok: false, why: 'A howling chasm — you need the Climbing Rope (floor 3) to cross.' };
  }
  if (t === T.DOOR && !hasGear(game, 'key')) {
    return { ok: false, why: 'A locked door — you need the Brass Key (floor 7).' };
  }
  if (t === T.RUBBLE && !hasGear(game, 'pick')) {
    return { ok: false, why: 'Rubble blocks the way — you need the Iron Pick (floor 6) to clear it.' };
  }
  return { ok: true, tile: t };
}

function attackCreature(game, c) {
  const p = game.player;
  const dmg = Math.max(1, p.atk + game.rng.int(0, 2) - c.def);
  c.hp -= dmg;
  say(game, `You hit the ${c.type.name} for ${dmg}.`);
  if (c.hp <= 0) {
    p.kills += 1;
    if (p.healOnKill > 0) p.hp = Math.min(p.maxHp, p.hp + p.healOnKill);
    say(game, `The ${c.type.name} falls. (+${xpForKill(c)} XP)`);
    gainXp(game, xpForKill(c));
    if (c.type.boss) {
      say(game, 'Ghor the Hollow Maw is driven out!');
      if (game.quest.id === 'beast') finishObjective(game, 'The beast is slain.');
    }
  }
}

function creatureAct(game, c) {
  const p = game.player;
  const floor = floorOf(game);
  if (c.hp <= 0 || game.screen !== SCREEN_PLAY) return;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dist = Math.max(Math.abs(dx), Math.abs(dy));
  const steps = c.type.pack && floor.creatures.some((o) => o !== c && o.hp > 0 && o.type.pack && Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) <= 3) ? 2 : 1;
  for (let s = 0; s < steps; s++) {
    if (c.hp <= 0 || game.screen !== SCREEN_PLAY) return;
    const ddx = p.x - c.x;
    const ddy = p.y - c.y;
    const d = Math.max(Math.abs(ddx), Math.abs(ddy));
    if (d <= 1) {
      hitPlayer(game, c);
      return;
    }
    if (c.type.ranged && d <= 3) {
      hitPlayer(game, c, true);
      return;
    }
    // One greedy step toward Bram, else a wander.
    let mx = 0;
    let my = 0;
    if (d <= 6) {
      mx = Math.abs(ddx) > Math.abs(ddy) ? Math.sign(ddx) : 0;
      my = mx === 0 ? Math.sign(ddy) : (game.rng.chance(0.5) ? Math.sign(ddy) : 0);
      if (mx !== 0 && my !== 0 && game.rng.chance(0.5)) my = 0;
    } else {
      const dir = game.rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]);
      [mx, my] = dir;
    }
    const nx = c.x + mx;
    const ny = c.y + my;
    if (terrainAt(floor, nx, ny) !== T.FLOOR) continue;
    if (creatureAt(floor, nx, ny)) continue;
    if (nx === p.x && ny === p.y) {
      hitPlayer(game, c);
      return;
    }
    c.x = nx;
    c.y = ny;
  }
}

function hitPlayer(game, c, ranged = false) {
  const p = game.player;
  const dmg = Math.max(1, c.atk + game.rng.int(0, 2) - p.def);
  p.hp -= dmg;
  say(game, ranged
    ? `The ${c.type.name} strikes from afar for ${dmg}.`
    : `The ${c.type.name} hits you for ${dmg}.`);
  if (c.type.drain && p.maxHp > 10) {
    p.maxHp -= 1;
    p.hp = Math.min(p.hp, p.maxHp);
    say(game, `The ${c.type.name} drains your strength! Max HP ${p.maxHp}.`);
  }
  if (c.type.web && game.rng.chance(0.35)) {
    game.rooted = 1;
    say(game, `Webs hold your feet — you cannot move next turn.`);
  }
  if (p.hp <= 0) {
    p.hp = 0;
    game.screen = SCREEN_DEAD;
    say(game, `${game.quest.name} — ended on floor ${game.floorN}, turn ${p.turns}.`);
  }
}

function stepOnto(game, x, y) {
  const p = game.player;
  const floor = floorOf(game);
  const t = terrainAt(floor, x, y);
  p.x = x;
  p.y = y;
  if (t === T.RUBBLE) {
    floor.tiles[y][x] = T.FLOOR;
    say(game, 'You clear the rubble with the Iron Pick.');
  }
  // Stairs.
  if (floor.stairsDown && x === floor.stairsDown.x && y === floor.stairsDown.y) {
    descend(game);
    return;
  }
  if (floor.stairsUp && x === floor.stairsUp.x && y === floor.stairsUp.y) {
    ascend(game);
    return;
  }
  // Shrine: turn in a finished quest.
  if (floor.shrine && x === floor.shrine.x && y === floor.shrine.y) {
    if (game.objectiveDone) {
      game.screen = SCREEN_WON;
      say(game, `You lay the quest to rest at the Pine Gate shrine. ${game.quest.name} — done.`);
    } else {
      say(game, 'The shrine waits. Finish the quest, then return here.');
    }
  }
  // Clues.
  const clue = clueAt(floor, x, y);
  if (clue) {
    game.clueFound = clue.text;
    say(game, `Inscription: ${clue.text}`);
    floor.clues.splice(floor.clues.indexOf(clue), 1);
  }
  // Items.
  const it = itemAt(floor, x, y);
  if (it) {
    floor.items.splice(floor.items.indexOf(it), 1);
    if (it.kind === 'gear') {
      p.gear.add(it.id);
      const gear = GEAR.find((g) => g.id === it.id);
      say(game, `You take the ${it.name}. It opens the way: ${gear.gates}.`);
    } else if (it.kind === 'potion') {
      p.potions += 1;
      say(game, `Pine Tonic taken (${p.potions} carried). Press Q to drink.`);
    } else if (it.kind === 'relic') {
      if (it.relic.effect === 'quest') {
        say(game, 'You lift the Ember Relic — it burns warm, not hot.');
        finishObjective(game, 'The Ember Relic is yours.');
      }
      applyRelic(game, it.relic);
    } else if (it.kind === 'stone') {
      if (!hasGear(game, 'ward')) {
        say(game, 'The curse-stone burns your hands — you need the Ward Charm (floor 4).');
        floor.items.push(it);
        return;
      }
      game.stonesSmashed += 1;
      say(game, `Curse-stone smashed (${game.stonesSmashed}/3).`);
      if (game.stonesSmashed >= 3) finishObjective(game, 'The last curse-stone shatters.');
    }
  }
  // Gear waiting in this stair room is taken on entering the room.
  const gearHere = floor.items.find((i) => i.kind === 'gear' && roomHas(floor, i.room, x, y));
  if (gearHere) {
    floor.items.splice(floor.items.indexOf(gearHere), 1);
    p.gear.add(gearHere.id);
    const gear = GEAR.find((g) => g.id === gearHere.id);
    say(game, `You take the ${gearHere.name}. It opens the way: ${gear.gates}.`);
  }
}

function roomHas(floor, roomIndex, x, y) {
  const r = floor.rooms[roomIndex];
  return r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function descend(game) {
  game.floorN += 1;
  game.deepest = Math.max(game.deepest, game.floorN);
  const floor = floorOf(game);
  game.player.x = floor.stairsUp.x;
  game.player.y = floor.stairsUp.y;
  say(game, `Floor ${game.floorN} — ${floor.region.name}. ${floor.region.desc}.`);
  if (game.returning && !floor.changed) {
    changePass(floor, game.rng);
    say(game, 'THE PASS HAS CHANGED: rubble has fallen, new creatures have moved in.');
  }
}

function ascend(game) {
  game.floorN -= 1;
  const floor = floorOf(game);
  game.player.x = floor.stairsDown.x;
  game.player.y = floor.stairsDown.y;
  say(game, `Back to floor ${game.floorN} — ${floor.region.name}.`);
  if (game.returning && !floor.changed) {
    changePass(floor, game.rng);
    say(game, 'THE PASS HAS CHANGED: rubble has fallen, new creatures have moved in.');
  }
}

/** One player turn: move (or bump-attack), then the creatures answer. */
export function movePlayer(game, dx, dy) {
  if (game.screen !== SCREEN_PLAY) return;
  const p = game.player;
  if (game.rooted > 0) {
    game.rooted -= 1;
    say(game, 'You tear free of the webs.');
    endTurn(game);
    return;
  }
  const floor = floorOf(game);
  const nx = p.x + dx;
  const ny = p.y + dy;
  const foe = creatureAt(floor, nx, ny);
  if (foe) {
    attackCreature(game, foe);
    endTurn(game);
    return;
  }
  const enter = canEnter(game, floor, nx, ny);
  if (!enter.ok) {
    if (enter.why) say(game, enter.why);
    return;
  }
  stepOnto(game, nx, ny);
  endTurn(game);
}

export function waitTurn(game) {
  if (game.screen !== SCREEN_PLAY) return;
  say(game, 'You wait, listening to the mountain.');
  endTurn(game);
}

export function quaff(game) {
  if (game.screen !== SCREEN_PLAY) return;
  const p = game.player;
  if (p.potions <= 0) {
    say(game, 'No tonic left.');
    return;
  }
  if (p.hp >= p.maxHp) {
    say(game, 'Already at full health.');
    return;
  }
  p.potions -= 1;
  p.hp = Math.min(p.maxHp, p.hp + 8);
  say(game, `You drink a Pine Tonic. HP ${p.hp}/${p.maxHp}.`);
  endTurn(game);
}

function endTurn(game) {
  const p = game.player;
  p.turns += 1;
  if (game.screen !== SCREEN_PLAY) return;
  for (const c of [...floorOf(game).creatures]) creatureAct(game, c);
}

export function outcome(game) {
  const p = game.player;
  return {
    quest: game.quest.name,
    seed: game.seed,
    turns: p.turns,
    kills: p.kills,
    deepest: game.deepest,
    relics: p.relics.length,
    level: p.lvl,
    outcome: game.screen === SCREEN_WON ? 'VICTORY' : game.screen === SCREEN_DEAD ? 'FELL' : 'ABANDONED',
  };
}

// Screenshot staging: ?shot=cover|encounter|return|end (with &seed=N) builds a
// deterministic scene from the game's own code and renders it, so each screenshot
// is a real render of the game, never an edit or a composite.

import { SCREEN_DEAD, SCREEN_PLAY, createGame, floorOf, say } from './game.js';
import { CREATURES, RELICS, trueClue } from './data.js';
import { changePass } from './world.js';

function corridorTile(floor) {
  // A corridor tile with a clear 6-tile stretch (2 behind, 3 ahead) of plain
  // floor, so the staged creatures never land on stairs, a shrine or an item.
  const clear = (x, y, dx, dy) => {
    for (let k = -2; k <= 3; k++) {
      const cx = x + dx * k;
      const cy = y + dy * k;
      if (floor.tiles[cy][cx] !== '.') return false;
      if (floor.stairsDown && floor.stairsDown.x === cx && floor.stairsDown.y === cy) return false;
      if (floor.stairsUp && floor.stairsUp.x === cx && floor.stairsUp.y === cy) return false;
      if (floor.shrine && floor.shrine.x === cx && floor.shrine.y === cy) return false;
      if (floor.items.some((i) => i.x === cx && i.y === cy)) return false;
      if (floor.clues.some((c) => c.x === cx && c.y === cy)) return false;
    }
    return true;
  };
  for (let y = 2; y < floor.tiles.length - 2; y++) {
    for (let x = 2; x < floor.tiles[y].length - 2; x++) {
      if (floor.tiles[y][x] !== '.') continue;
      const up = floor.tiles[y - 1][x];
      const down = floor.tiles[y + 1][x];
      const left = floor.tiles[y][x - 1];
      const right = floor.tiles[y][x + 1];
      if (up === '#' && down === '#' && clear(x, y, 1, 0)) return { x, y, dx: 1, dy: 0 };
      if (left === '#' && right === '#' && clear(x, y, 0, 1)) return { x, y, dx: 0, dy: 1 };
    }
  }
  return null;
}

function roomTile(floor, roomIndex) {
  const r = floor.rooms[roomIndex];
  return { x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2) };
}

function putCreature(game, floor, typeName, x, y) {
  // Always a fresh creature: reusing one would move the same creature twice
  // when a scene needs two of a kind.
  const type = CREATURES.find((c) => c.name === typeName);
  const found = { type, x, y, hp: type.hp, maxHp: type.hp, atk: type.atk, def: type.def };
  floor.creatures.push(found);
  return found;
}

export function stageShot(game, name) {
  const p = game.player;
  if (name === 'cover') {
    game.screen = SCREEN_PLAY;
    game.floorN = 3;
    const floor = floorOf(game);
    const at = roomTile(floor, 1);
    p.x = at.x;
    p.y = at.y;
    p.gear.add('lantern');
    p.gear.add('rope');
    p.hp = 26;
    p.potions = 2;
    game.clueFound = trueClue(game.quest);
    p.relics.push(RELICS[0], RELICS[2]);
    p.atk += RELICS[0].value;
    p.maxHp += RELICS[2].value;
    p.hp = Math.min(p.maxHp, p.hp);
    putCreature(game, floor, 'Grey Wolf', at.x + 3, at.y);
    putCreature(game, floor, 'Moss Goblin', at.x + 2, at.y + 2);
    putCreature(game, floor, 'Stone Spider', at.x - 3, at.y + 1);
    say(game, 'Floor 3 — Lantern Hollow. A wolf circles; a goblin blocks the stair room.');
    say(game, 'The corridor behind you is narrow: fall back and fight them one at a time.');
  } else if (name === 'encounter') {
    game.screen = SCREEN_PLAY;
    game.floorN = 4;
    const floor = floorOf(game);
    const at = corridorTile(floor) || { ...roomTile(floor, 1), dx: 1, dy: 0 };
    p.x = at.x;
    p.y = at.y;
    p.gear.add('lantern');
    p.gear.add('rope');
    p.gear.add('ward');
    p.hp = 22;
    p.potions = 1;
    game.clueFound = trueClue(game.quest);
    putCreature(game, floor, 'Grey Wolf', at.x + at.dx, at.y + at.dy);
    putCreature(game, floor, 'Grey Wolf', at.x + at.dx * 2, at.y + at.dy * 2);
    putCreature(game, floor, 'Frost Mite', at.x - at.dx * 2, at.y - at.dy * 2);
    say(game, 'Two grey wolves close in from the front, a frost mite from behind.');
    say(game, 'TACTICAL CHOICE: stand and swing (2-on-1), or fall back through the narrow');
    say(game, 'corridor and fight them one at a time — wolves hunt in packs, alone they falter.');
  } else if (name === 'return') {
    game.screen = SCREEN_PLAY;
    game.floorN = 6;
    game.objectiveDone = true;
    game.returning = true;
    game.stonesSmashed = 3;
    const floor = floorOf(game);
    changePass(floor, game.rng);
    const at = floor.stairsUp || roomTile(floor, 0);
    p.x = at.x + 1;
    p.y = at.y;
    p.gear.add('lantern');
    p.gear.add('rope');
    p.gear.add('ward');
    p.gear.add('pick');
    p.hp = 18;
    p.potions = 1;
    p.kills = 11;
    game.clueFound = trueClue(game.quest);
    putCreature(game, floor, 'Bone Hound', at.x + 4, at.y);
    putCreature(game, floor, 'Ashen Cultist', at.x + 5, at.y + 1);
    say(game, 'THE PASS HAS CHANGED: rubble has fallen, new creatures have moved in.');
    say(game, 'The stair you climbed is buried — clear the rubble with the Iron Pick, or find the long way round.');
  } else if (name === 'end') {
    game.screen = SCREEN_DEAD;
    game.floorN = 7;
    game.deepest = 7;
    p.hp = 0;
    p.turns = 312;
    p.kills = 14;
    p.lvl = 4;
    p.relics.push(RELICS[0], RELICS[2], RELICS[9], RELICS[13], RELICS[19]);
    p.gear.add('lantern');
    p.gear.add('rope');
    p.gear.add('ward');
    game.clueFound = trueClue(game.quest);
    say(game, 'A cinder hound tears past your guard on floor 7.');
    say(game, 'Bram has fallen. Death ends the run — the mountain keeps the relics.');
  } else {
    game.screen = SCREEN_PLAY;
  }
  return game;
}

export { createGame };

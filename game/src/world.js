// World generation: nine connected regions, one floor each, built from one seed.
// Rooms join in a ring, so blocking any single corridor never strands the climber;
// gear always waits in the stair room of its floor, before the danger it gates.

import { CREATURES, GEAR, REGIONS, RELICS, DECOY_CLUES, trueClue } from './data.js';

export const W = 64;
export const H = 22;

// Terrain tiles. Items, inscriptions and creatures live in lists, drawn over the map.
export const T = {
  WALL: '#', FLOOR: '.', DARK: '~', CHASM: '=', DOOR: 'D', RUBBLE: '%',
};

function blankFloor() {
  const tiles = [];
  for (let y = 0; y < H; y++) tiles.push(new Array(W).fill(T.WALL));
  return tiles;
}

function carveRoom(tiles, r) {
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) tiles[y][x] = T.FLOOR;
  }
}

function carveCorridor(tiles, x1, y1, x2, y2) {
  let x = x1;
  let y = y1;
  const path = [];
  while (x !== x2) {
    tiles[y][x] = T.FLOOR;
    path.push({ x, y });
    x += Math.sign(x2 - x);
  }
  while (y !== y2) {
    tiles[y][x] = T.FLOOR;
    path.push({ x, y });
    y += Math.sign(y2 - y);
  }
  tiles[y][x] = T.FLOOR;
  path.push({ x, y });
  return path;
}

function overlaps(a, b) {
  return a.x < b.x + b.w + 1 && a.x + a.w + 1 > b.x && a.y < b.y + b.h + 1 && a.y + a.h + 1 > b.y;
}

function roomCenter(r) {
  return { x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2) };
}

function randomFloorTile(rng, room) {
  return {
    x: rng.int(room.x + 1, room.x + room.w - 2),
    y: rng.int(room.y + 1, room.y + room.h - 2),
  };
}

/** Build one floor of the pass. `quest` picks which target waits on floor 9. */
export function buildFloor(n, rng, quest) {
  const tiles = blankFloor();
  const rooms = [];
  let tries = 0;
  const want = rng.int(6, 8);
  while (rooms.length < want && tries < 200) {
    tries++;
    const w = rng.int(6, 12);
    const h = rng.int(4, 6);
    const x = rng.int(1, W - w - 1);
    const y = rng.int(1, H - h - 1);
    const r = { x, y, w, h };
    if (rooms.some((o) => overlaps(o, r))) continue;
    rooms.push(r);
    carveRoom(tiles, r);
  }
  // Ring of corridors: room i joins room i+1, last joins first.
  const corridors = [];
  for (let i = 0; i < rooms.length; i++) {
    const a = roomCenter(rooms[i]);
    const b = roomCenter(rooms[(i + 1) % rooms.length]);
    corridors.push(carveCorridor(tiles, a.x, a.y, b.x, b.y));
  }

  const first = rooms[0];
  const last = rooms[rooms.length - 1];
  const start = roomCenter(first);
  const stairsUp = n > 1 ? { x: start.x, y: start.y } : null;
  const stairsDown = n < 9 ? roomCenter(last) : null;

  const floor = {
    n,
    region: REGIONS[n - 1],
    tiles,
    rooms,
    corridors,
    stairsUp,
    stairsDown,
    shrine: n === 1 ? { x: start.x + 1, y: start.y } : null,
    items: [],
    clues: [],
    creatures: [],
    changed: false,
  };

  // Gear waits in the stair room of its floor, on the way down.
  const gear = GEAR.find((g) => g.floor === n);
  if (gear && stairsDown) {
    floor.items.push({
      kind: 'gear', id: gear.id, name: gear.name, glyph: gear.glyph,
      x: stairsDown.x + 1, y: stairsDown.y, room: rooms.length - 1,
    });
  }
  // Potions scattered through the pass.
  const potions = rng.int(2, 3);
  for (let i = 0; i < potions; i++) {
    const room = rooms[rng.int(1, rooms.length - 1)];
    const p = randomFloorTile(rng, room);
    floor.items.push({ kind: 'potion', name: 'Pine Tonic', glyph: '!', x: p.x, y: p.y, heal: 8 });
  }
  // Relics: one or two a floor. The Ember Relic itself waits on floor 9.
  if (n < 9) {
    const count = rng.int(1, 2);
    const pool = RELICS.filter((r) => r.effect !== 'quest');
    for (let i = 0; i < count; i++) {
      const room = rooms[rng.int(1, rooms.length - 1)];
      const p = randomFloorTile(rng, room);
      const relic = rng.pick(pool);
      floor.items.push({ kind: 'relic', name: relic.name, glyph: '*', x: p.x, y: p.y, relic });
    }
  }
  // Clues: the true one on floor 2, decoys on floors 3 and 4.
  if (n === 2) {
    const p = randomFloorTile(rng, rooms[rng.int(1, rooms.length - 1)]);
    floor.clues.push({ x: p.x, y: p.y, text: trueClue(quest), true: true });
  }
  if (n === 3 || n === 4) {
    const p = randomFloorTile(rng, rooms[rng.int(1, rooms.length - 1)]);
    floor.clues.push({ x: p.x, y: p.y, text: DECOY_CLUES[n - 3], true: false });
  }
  // Dark ground from floor 6: patches inside rooms past the first.
  if (n >= 6) {
    for (let i = 1; i < rooms.length; i++) {
      if (!rng.chance(0.5)) continue;
      const room = rooms[i];
      const cx = rng.int(room.x + 1, room.x + room.w - 2);
      const cy = rng.int(room.y + 1, room.y + room.h - 2);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (tiles[y] && tiles[y][x] === T.FLOOR) tiles[y][x] = T.DARK;
        }
      }
    }
  }
  // Chasm bridges from floor 7: one corridor becomes a rope bridge.
  if (n >= 7 && corridors.length > 2) {
    const seg = corridors[2];
    for (const p of seg) {
      if (tiles[p.y][p.x] === T.FLOOR) tiles[p.y][p.x] = T.CHASM;
    }
  }
  // The locked door to the summit vault, on floor 9 before the last room.
  if (n === 9) {
    const lastCorridor = corridors[corridors.length - 1];
    const door = lastCorridor[Math.floor(lastCorridor.length / 2)];
    if (door) tiles[door.y][door.x] = T.DOOR;
  }
  // Quest targets on floor 9.
  if (n === 9) {
    const p = randomFloorTile(rng, last);
    if (quest.id === 'relic') {
      const relic = RELICS.find((r) => r.effect === 'quest');
      floor.items.push({ kind: 'relic', name: relic.name, glyph: '*', x: p.x, y: p.y, relic });
    } else if (quest.id === 'curse') {
      floor.items.push({ kind: 'stone', name: 'Curse-Stone', glyph: '0', x: p.x, y: p.y });
    }
  }
  if (n === 5 || n === 7) {
    const p = randomFloorTile(rng, rooms[rng.int(1, rooms.length - 1)]);
    floor.items.push({ kind: 'stone', name: 'Curse-Stone', glyph: '0', x: p.x, y: p.y });
  }
  // Creatures: more and meaner the higher the climb.
  const creatureCount = 3 + n;
  const types = CREATURES.filter((c) => c.minFloor <= n && !c.boss);
  for (let i = 0; i < creatureCount; i++) {
    const room = rooms[rng.int(1, rooms.length - 1)];
    const p = randomFloorTile(rng, room);
    const type = rng.pick(types);
    const scale = 1 + (n - type.minFloor) * 0.15;
    floor.creatures.push({
      type, x: p.x, y: p.y,
      hp: Math.round(type.hp * scale),
      maxHp: Math.round(type.hp * scale),
      atk: type.atk, def: type.def,
    });
  }
  // Ghor always guards the summit.
  if (n === 9) {
    const bossType = CREATURES.find((c) => c.boss);
    const p = randomFloorTile(rng, last);
    floor.creatures.push({
      type: bossType, x: p.x, y: p.y, hp: bossType.hp, maxHp: bossType.hp,
      atk: bossType.atk, def: bossType.def,
    });
  }
  return floor;
}

/**
 * The pass changes behind the climber: rubble falls across corridors, new
 * creatures move in. Rubble never lands beside a stair and never more than one
 * tile per corridor, so the way back is harder but never closed.
 */
export function changePass(floor, rng) {
  if (floor.changed) return;
  floor.changed = true;
  const nearStair = (p) => {
    for (const s of [floor.stairsUp, floor.stairsDown]) {
      if (s && Math.abs(s.x - p.x) + Math.abs(s.y - p.y) <= 2) return true;
    }
    return false;
  };
  for (const seg of floor.corridors) {
    if (!rng.chance(0.6)) continue;
    const p = seg[Math.floor(seg.length / 2)];
    if (p && floor.tiles[p.y][p.x] === T.FLOOR && !nearStair(p)) {
      floor.tiles[p.y][p.x] = T.RUBBLE;
    }
  }
  const types = CREATURES.filter((c) => c.minFloor <= floor.n && !c.boss);
  for (let i = 0; i < 3; i++) {
    const room = floor.rooms[rng.int(0, floor.rooms.length - 1)];
    const p = randomFloorTile(rng, room);
    const type = rng.pick(types);
    floor.creatures.push({
      type, x: p.x, y: p.y, hp: type.hp, maxHp: type.hp, atk: type.atk, def: type.def,
    });
  }
}

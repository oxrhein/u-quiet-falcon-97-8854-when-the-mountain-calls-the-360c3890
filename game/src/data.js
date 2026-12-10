// EMBERHOLD data: every creature, relic, region and piece of gear in the game.
// The title claims 23 creatures and 31 relics: those counts are the lengths of
// CREATURES and RELICS below, verified by a script, not by hand.

export const TITLE = 'EMBERHOLD';
export const HERO = 'Bram';
export const MOUNTAIN = 'the Hollow Mountain';

// Nine connected regions of the pass, one per floor, in climbing order.
export const REGIONS = [
  { name: 'Pine Gate', desc: 'low pines, cold wind, the last warm fire' },
  { name: 'Goat Trail', desc: 'narrow ledges, loose stone, goat bells' },
  { name: 'Lantern Hollow', desc: 'old lantern posts, dark hollows between them' },
  { name: 'Ward Shrine', desc: 'a cracked shrine, wards humming faintly' },
  { name: 'Ember Steps', desc: 'warm stone, ash in the air, dark pockets' },
  { name: 'Rubble Stair', desc: 'a stair half-buried in fallen rock' },
  { name: 'Wind Chasm', desc: 'a howling gap, bridges of frayed rope' },
  { name: 'Cinder Vault', desc: 'black vaults, a locked door, old smoke' },
  { name: 'Hollow Summit', desc: 'the peak, the cold, the thing that waits' },
];

// One quest per seed: recover a relic, break a curse, or drive out a beast.
export const QUESTS = [
  {
    id: 'relic',
    name: 'Recover the Ember Relic',
    brief: 'Bring the Ember Relic down from the Hollow Summit to the Pine Gate shrine.',
    target: 'the Ember Relic, on a pedestal on floor 9',
  },
  {
    id: 'curse',
    name: 'Break the Hollow Curse',
    brief: 'Smash the 3 curse-stones (floors 5, 7 and 9), then return to the Pine Gate shrine.',
    target: '3 curse-stones on floors 5, 7 and 9',
  },
  {
    id: 'beast',
    name: 'Drive out Ghor the Hollow Maw',
    brief: 'Slay Ghor the Hollow Maw on the Hollow Summit, then return to the Pine Gate shrine.',
    target: 'Ghor the Hollow Maw, on floor 9',
  },
];

// Gear that opens the way. Each piece is found in the stair room of its floor,
// so a climber who keeps climbing always finds it before the danger it gates.
export const GEAR = [
  { id: 'lantern', name: 'Ember Lantern', glyph: 'L', floor: 2, gates: 'dark ground (~): without it the dark swallows you' },
  { id: 'rope', name: 'Climbing Rope', glyph: 'R', floor: 3, gates: 'chasm bridges (=): without it you cannot cross' },
  { id: 'ward', name: 'Ward Charm', glyph: 'W', floor: 4, gates: 'curse-stones: without it they burn your hands' },
  { id: 'pick', name: 'Iron Pick', glyph: 'P', floor: 6, gates: 'rubble (%): without it the changed pass blocks you' },
  { id: 'key', name: 'Brass Key', glyph: 'K', floor: 7, gates: 'the locked door (D) to the summit vault' },
];

// 23 creatures. glyph: map letter. hp/atk/def: base stats, scaled by floor.
// ranged: attacks from up to 3 tiles. drain: hit lowers max HP by 1 (restored on level).
// web: sometimes roots the player for a turn. pack: moves twice when a packmate is near.
export const CREATURES = [
  { name: 'Cave Rat', glyph: 'r', hp: 4, atk: 2, def: 0, minFloor: 1 },
  { name: 'Torch Bat', glyph: 'b', hp: 5, atk: 2, def: 0, minFloor: 1 },
  { name: 'Pebble Snake', glyph: 's', hp: 6, atk: 3, def: 0, minFloor: 1 },
  { name: 'Blind Mole', glyph: 'm', hp: 7, atk: 3, def: 1, minFloor: 2 },
  { name: 'Moss Goblin', glyph: 'g', hp: 8, atk: 3, def: 1, minFloor: 2 },
  { name: 'Rook Crow', glyph: 'c', hp: 6, atk: 3, def: 0, minFloor: 2, ranged: true },
  { name: 'Stone Spider', glyph: 'x', hp: 9, atk: 4, def: 1, minFloor: 3, web: true },
  { name: 'Feral Goat', glyph: 'G', hp: 12, atk: 4, def: 1, minFloor: 3 },
  { name: 'Grey Wolf', glyph: 'w', hp: 11, atk: 5, def: 1, minFloor: 3, pack: true },
  { name: 'Frost Mite', glyph: 'f', hp: 8, atk: 4, def: 2, minFloor: 4 },
  { name: 'Deep Toad', glyph: 't', hp: 14, atk: 4, def: 2, minFloor: 4 },
  { name: 'Hollow Wisp', glyph: 'o', hp: 10, atk: 5, def: 0, minFloor: 5, drain: true },
  { name: 'Ember Imp', glyph: 'i', hp: 12, atk: 6, def: 1, minFloor: 5, ranged: true },
  { name: 'Iron Beetle', glyph: 'B', hp: 18, atk: 5, def: 4, minFloor: 5 },
  { name: 'Bone Hound', glyph: 'h', hp: 15, atk: 6, def: 1, minFloor: 6, pack: true },
  { name: 'Ashen Cultist', glyph: 'A', hp: 13, atk: 6, def: 1, minFloor: 6, ranged: true },
  { name: 'Whisper Shade', glyph: 'S', hp: 14, atk: 7, def: 0, minFloor: 7, drain: true },
  { name: 'Chasm Eel', glyph: 'e', hp: 16, atk: 7, def: 2, minFloor: 7 },
  { name: 'Root Strangler', glyph: 'v', hp: 20, atk: 7, def: 2, minFloor: 8, web: true },
  { name: 'Grave Wight', glyph: 'W', hp: 22, atk: 8, def: 2, minFloor: 8, drain: true },
  { name: 'Storm Hawk', glyph: 'H', hp: 18, atk: 8, def: 1, minFloor: 8, ranged: true },
  { name: 'Cinder Hound', glyph: 'C', hp: 24, atk: 9, def: 3, minFloor: 9, pack: true },
  { name: 'Ghor the Hollow Maw', glyph: 'M', hp: 60, atk: 10, def: 3, minFloor: 9, boss: true },
];

// 31 relics. Each grants a permanent passive the moment Bram picks it up.
export const RELICS = [
  { name: 'Ember of the First Fire', glyph: '*', effect: 'atk', value: 2, text: '+2 attack' },
  { name: 'Goat-Bell Charm', glyph: '*', effect: 'def', value: 1, text: '+1 defence' },
  { name: 'Pine-Resin Flask', glyph: '*', effect: 'maxhp', value: 6, text: '+6 max HP' },
  { name: 'Stoneheart Pebble', glyph: '*', effect: 'def', value: 2, text: '+2 defence' },
  { name: 'Lantern Oil, Unspilled', glyph: '*', effect: 'atk', value: 1, text: '+1 attack' },
  { name: 'Wolf-Fang Knife', glyph: '*', effect: 'atk', value: 2, text: '+2 attack' },
  { name: 'Mole-Eye Lens', glyph: '*', effect: 'sight', value: 1, text: 'see one tile further' },
  { name: 'Crow Feather Quill', glyph: '*', effect: 'xp', value: 1, text: 'double XP from kills' },
  { name: 'Spider-Silk Gloves', glyph: '*', effect: 'def', value: 1, text: '+1 defence' },
  { name: 'Frost Mite Shell', glyph: '*', effect: 'maxhp', value: 8, text: '+8 max HP' },
  { name: 'Toadstool Cap', glyph: '*', effect: 'heal', value: 2, text: 'heal 2 HP per kill' },
  { name: 'Wisp-Light Vial', glyph: '*', effect: 'atk', value: 1, text: '+1 attack' },
  { name: 'Imp Horn', glyph: '*', effect: 'atk', value: 2, text: '+2 attack' },
  { name: 'Beetle Plate', glyph: '*', effect: 'def', value: 2, text: '+2 defence' },
  { name: 'Hound Collar', glyph: '*', effect: 'maxhp', value: 6, text: '+6 max HP' },
  { name: 'Cultist Beads', glyph: '*', effect: 'heal', value: 3, text: 'heal 3 HP per kill' },
  { name: 'Shade Veil', glyph: '*', effect: 'def', value: 2, text: '+2 defence' },
  { name: 'Eel-Skin Boots', glyph: '*', effect: 'atk', value: 1, text: '+1 attack' },
  { name: 'Strangler Root', glyph: '*', effect: 'maxhp', value: 10, text: '+10 max HP' },
  { name: 'Wight Shroud', glyph: '*', effect: 'def', value: 3, text: '+3 defence' },
  { name: 'Hawk Eye', glyph: '*', effect: 'sight', value: 2, text: 'see two tiles further' },
  { name: 'Cinder Coal', glyph: '*', effect: 'atk', value: 3, text: '+3 attack' },
  { name: 'Summit Snowbell', glyph: '*', effect: 'heal', value: 2, text: 'heal 2 HP per kill' },
  { name: 'Old Trail Map', glyph: '*', effect: 'xp', value: 1, text: 'double XP from kills' },
  { name: 'Brass Compass', glyph: '*', effect: 'maxhp', value: 6, text: '+6 max HP' },
  { name: 'Mossy Coin', glyph: '*', effect: 'atk', value: 1, text: '+1 attack' },
  { name: 'Chalk of the Guide', glyph: '*', effect: 'def', value: 1, text: '+1 defence' },
  { name: 'Thawed Honey', glyph: '*', effect: 'heal', value: 4, text: 'heal 4 HP per kill' },
  { name: 'Broken Bell', glyph: '*', effect: 'maxhp', value: 8, text: '+8 max HP' },
  { name: 'Pinecone Crown', glyph: '*', effect: 'atk', value: 2, text: '+2 attack' },
  { name: 'The Ember Relic', glyph: '*', effect: 'quest', value: 0, text: 'the quest relic itself' },
];

// Clue texts. The true clue names the real target floor; decoys name wrong ones.
export function trueClue(quest) {
  if (quest.id === 'relic') return 'TRUE CLUE: "The Ember Relic sleeps beneath the third bell of floor 9."';
  if (quest.id === 'curse') return 'TRUE CLUE: "Three stones hum on floors 5, 7 and 9 — smash them all."';
  return 'TRUE CLUE: "Ghor nests on floor 9, behind the locked door, past the cinders."';
}
export const DECOY_CLUES = [
  'FADED CLUE: "The summit holds nothing but wind." (a lie — the summit holds everything)',
  'FADED CLUE: "Dig on floor 4, the mountain keeps its gold low." (a lie — nothing is buried on 4)',
  'FADED CLUE: "The beast sleeps on floor 6, do not wake it." (a lie — floor 6 holds only rubble)',
];

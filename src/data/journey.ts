import type { GameStage } from '../types/osrs';

export type JourneyNodeKind = 'quest' | 'diary' | 'gear' | 'boss';

export type JourneyLane = 'mobility' | 'combat' | 'magic-range' | 'pvm';

export interface JourneyNodeDef {
  id: string;
  kind: JourneyNodeKind;
  refId: string; // Maps to QUESTS / DIARIES / GEAR_ITEMS / BOSSES id
  shortLabel: string;
  stage: GameStage;
  lane: JourneyLane;
  col: number; // 0..7 left-to-right progression column
  row: number; // 0..5 vertical track
}

export interface JourneyEdgeDef {
  from: string;
  to: string;
  label?: string;
}

export const JOURNEY_STAGES: Array<{ stage: GameStage; label: string; cols: [number, number] }> = [
  { stage: 'early', label: 'Early Game', cols: [0, 1] },
  { stage: 'mid', label: 'Mid Game', cols: [2, 4] },
  { stage: 'late', label: 'Late Game', cols: [5, 6] },
  { stage: 'endgame', label: 'Endgame', cols: [7, 7] },
];

export const JOURNEY_NODES: JourneyNodeDef[] = [
  // Row 0: Travel, Mobility & Diaries
  { id: 'ardougne-easy', kind: 'diary', refId: 'ardougne-easy', shortLabel: 'Ardy Cloak 1', stage: 'early', lane: 'mobility', col: 0, row: 0 },
  { id: 'priest-in-peril', kind: 'quest', refId: 'priest-in-peril', shortLabel: 'Priest in Peril', stage: 'early', lane: 'mobility', col: 1, row: 0 },
  { id: 'nature-spirit', kind: 'quest', refId: 'nature-spirit', shortLabel: 'Nature Spirit', stage: 'early', lane: 'mobility', col: 2, row: 0 },
  { id: 'fairytale-i', kind: 'quest', refId: 'fairytale-i', shortLabel: 'Fairytale I', stage: 'mid', lane: 'mobility', col: 3, row: 0 },
  { id: 'fairytale-ii', kind: 'quest', refId: 'fairytale-ii', shortLabel: 'Fairy Rings', stage: 'mid', lane: 'mobility', col: 4, row: 0 },
  { id: 'morytania-hard', kind: 'diary', refId: 'morytania-hard', shortLabel: 'Mory Hard Diary', stage: 'late', lane: 'mobility', col: 5, row: 0 },
  { id: 'sins-of-the-father', kind: 'quest', refId: 'sins-of-the-father', shortLabel: 'Sins of the Father', stage: 'late', lane: 'mobility', col: 6, row: 0 },
  { id: 'lumbridge-elite', kind: 'diary', refId: 'lumbridge-elite', shortLabel: 'Staffless Fairy Rings', stage: 'endgame', lane: 'mobility', col: 7, row: 0 },

  // Row 1: Early XP -> Melee -> RFD -> Barrows Gloves -> MM2
  { id: 'waterfall-quest', kind: 'quest', refId: 'waterfall-quest', shortLabel: 'Waterfall Quest', stage: 'early', lane: 'combat', col: 0, row: 1 },
  { id: 'tree-gnome-village', kind: 'quest', refId: 'tree-gnome-village', shortLabel: 'Spirit Trees', stage: 'early', lane: 'combat', col: 1, row: 1 },
  { id: 'the-grand-tree', kind: 'quest', refId: 'the-grand-tree', shortLabel: 'The Grand Tree', stage: 'mid', lane: 'combat', col: 2, row: 1 },
  { id: 'monkey-madness-i', kind: 'quest', refId: 'monkey-madness-i', shortLabel: 'Monkey Madness I', stage: 'mid', lane: 'combat', col: 3, row: 1 },
  { id: 'dragon-scimitar', kind: 'gear', refId: 'dragon-scimitar', shortLabel: 'Dragon Scimitar', stage: 'mid', lane: 'combat', col: 4, row: 1 },
  { id: 'monkey-madness-ii', kind: 'quest', refId: 'monkey-madness-ii', shortLabel: 'Monkey Madness II', stage: 'late', lane: 'combat', col: 5, row: 1 },
  { id: 'necklace-of-anguish', kind: 'gear', refId: 'necklace-of-anguish', shortLabel: 'Zenyte Jewellery', stage: 'late', lane: 'combat', col: 6, row: 1 },
  { id: 'chambers-of-xeric', kind: 'boss', refId: 'chambers-of-xeric', shortLabel: 'Chambers of Xeric', stage: 'endgame', lane: 'pvm', col: 7, row: 1 },

  // Row 2: Lost City -> Desert Treasure -> RFD -> Barrows Gloves -> Dragon Defender -> Fire Cape
  { id: 'lost-city', kind: 'quest', refId: 'lost-city', shortLabel: 'Lost City', stage: 'early', lane: 'combat', col: 1, row: 2 },
  { id: 'desert-treasure-i', kind: 'quest', refId: 'desert-treasure-i', shortLabel: 'Ancient Magicks', stage: 'mid', lane: 'magic-range', col: 2, row: 2 },
  { id: 'recipe-for-disaster', kind: 'quest', refId: 'recipe-for-disaster', shortLabel: 'Recipe for Disaster', stage: 'mid', lane: 'combat', col: 3, row: 2 },
  { id: 'barrows-gloves', kind: 'gear', refId: 'barrows-gloves', shortLabel: 'Barrows Gloves', stage: 'mid', lane: 'combat', col: 4, row: 2 },
  { id: 'beneath-cursed-sands', kind: 'quest', refId: 'beneath-cursed-sands', shortLabel: 'Beneath Cursed Sands', stage: 'late', lane: 'pvm', col: 5, row: 2 },
  { id: 'tombs-of-amascut', kind: 'boss', refId: 'tombs-of-amascut', shortLabel: 'Tombs of Amascut', stage: 'late', lane: 'pvm', col: 6, row: 2 },
  { id: 'osmumtens-fang', kind: 'gear', refId: 'osmumtens-fang', shortLabel: "Osmumten's Fang", stage: 'endgame', lane: 'combat', col: 7, row: 2 },

  // Row 3: Ranged & Dragon Slayer II -> Vorkath -> Ava's Assembler
  { id: 'animal-magnetism', kind: 'quest', refId: 'animal-magnetism', shortLabel: 'Animal Magnetism', stage: 'early', lane: 'magic-range', col: 1, row: 3 },
  { id: 'avas-accumulator', kind: 'gear', refId: 'avas-accumulator', shortLabel: "Ava's Accumulator", stage: 'mid', lane: 'magic-range', col: 2, row: 3 },
  { id: 'tztok-jad', kind: 'boss', refId: 'tztok-jad', shortLabel: 'TzTok-Jad', stage: 'mid', lane: 'pvm', col: 3, row: 3 },
  { id: 'fire-cape', kind: 'gear', refId: 'fire-cape', shortLabel: 'Fire Cape', stage: 'mid', lane: 'combat', col: 4, row: 3 },
  { id: 'dragon-slayer-ii', kind: 'quest', refId: 'dragon-slayer-ii', shortLabel: 'Dragon Slayer II', stage: 'late', lane: 'pvm', col: 5, row: 3 },
  { id: 'vorkath', kind: 'boss', refId: 'vorkath', shortLabel: 'Vorkath', stage: 'late', lane: 'pvm', col: 6, row: 3 },
  { id: 'avas-assembler', kind: 'gear', refId: 'avas-assembler', shortLabel: "Ava's Assembler", stage: 'endgame', lane: 'magic-range', col: 7, row: 3 },

  // Row 4: Elven & Magic -> Iban's -> Barrows -> SOTE -> CG -> Bowfa
  { id: 'bone-voyage', kind: 'quest', refId: 'bone-voyage', shortLabel: 'Fossil Island', stage: 'early', lane: 'mobility', col: 0, row: 4 },
  { id: 'underground-pass', kind: 'quest', refId: 'underground-pass', shortLabel: 'Underground Pass', stage: 'early', lane: 'magic-range', col: 1, row: 4 },
  { id: 'ibans-staff', kind: 'gear', refId: 'ibans-staff', shortLabel: "Iban's Staff (u)", stage: 'mid', lane: 'magic-range', col: 2, row: 4 },
  { id: 'barrows', kind: 'boss', refId: 'barrows', shortLabel: 'Barrows', stage: 'mid', lane: 'pvm', col: 3, row: 4 },
  { id: 'song-of-the-elves', kind: 'quest', refId: 'song-of-the-elves', shortLabel: 'Song of the Elves', stage: 'mid', lane: 'mobility', col: 4, row: 4 },
  { id: 'corrupted-gauntlet', kind: 'boss', refId: 'corrupted-gauntlet', shortLabel: 'Corrupted Gauntlet', stage: 'late', lane: 'pvm', col: 5, row: 4 },
  { id: 'bow-of-faerdhinen', kind: 'gear', refId: 'bow-of-faerdhinen', shortLabel: 'Bowfa + Crystal', stage: 'late', lane: 'magic-range', col: 6, row: 4 },
  { id: 'zulrah', kind: 'boss', refId: 'zulrah', shortLabel: 'Zulrah', stage: 'endgame', lane: 'pvm', col: 7, row: 4 },

  // Row 5: Skilling / Mid-Game Combat Side-Track -> Scurrius -> Defender -> Moons of Peril -> Slayer Helm
  { id: 'temple-of-the-eye', kind: 'quest', refId: 'temple-of-the-eye', shortLabel: 'Guardians of the Rift', stage: 'early', lane: 'mobility', col: 0, row: 5 },
  { id: 'scurrius', kind: 'boss', refId: 'scurrius', shortLabel: 'Scurrius', stage: 'early', lane: 'pvm', col: 1, row: 5 },
  { id: 'dragon-defender', kind: 'gear', refId: 'dragon-defender', shortLabel: 'Dragon Defender', stage: 'mid', lane: 'combat', col: 2, row: 5 },
  { id: 'perilous-moons', kind: 'quest', refId: 'perilous-moons', shortLabel: 'Perilous Moons', stage: 'mid', lane: 'pvm', col: 3, row: 5 },
  { id: 'moons-of-peril', kind: 'boss', refId: 'moons-of-peril', shortLabel: 'Moons of Peril', stage: 'mid', lane: 'pvm', col: 4, row: 5 },
  { id: 'blood-moon-tassets', kind: 'gear', refId: 'blood-moon-tassets', shortLabel: 'Blood Moon Gear', stage: 'late', lane: 'combat', col: 5, row: 5 },
  { id: 'slayer-helmet-i', kind: 'gear', refId: 'slayer-helmet-i', shortLabel: 'Slayer Helmet (i)', stage: 'late', lane: 'combat', col: 6, row: 5 },
];

export const JOURNEY_EDGES: JourneyEdgeDef[] = [
  // Row 0: Mobility & Morytania chain
  { from: 'ardougne-easy', to: 'priest-in-peril' },
  { from: 'priest-in-peril', to: 'nature-spirit' },
  { from: 'nature-spirit', to: 'fairytale-i' },
  { from: 'lost-city', to: 'fairytale-i' },
  { from: 'fairytale-i', to: 'fairytale-ii' },
  { from: 'nature-spirit', to: 'morytania-hard' },
  { from: 'morytania-hard', to: 'sins-of-the-father' },
  { from: 'fairytale-ii', to: 'lumbridge-elite' },
  { from: 'song-of-the-elves', to: 'lumbridge-elite' },

  // Row 1: Gnome & Monkey Madness chain
  { from: 'waterfall-quest', to: 'tree-gnome-village' },
  { from: 'tree-gnome-village', to: 'the-grand-tree' },
  { from: 'the-grand-tree', to: 'monkey-madness-i' },
  { from: 'monkey-madness-i', to: 'dragon-scimitar' },
  { from: 'monkey-madness-i', to: 'monkey-madness-ii' },
  { from: 'monkey-madness-ii', to: 'necklace-of-anguish' },
  { from: 'necklace-of-anguish', to: 'chambers-of-xeric' },

  // Row 2: RFD / Barrows Gloves & ToA chain
  { from: 'priest-in-peril', to: 'desert-treasure-i' },
  { from: 'waterfall-quest', to: 'desert-treasure-i' },
  { from: 'desert-treasure-i', to: 'recipe-for-disaster' },
  { from: 'monkey-madness-i', to: 'recipe-for-disaster' },
  { from: 'lost-city', to: 'recipe-for-disaster' },
  { from: 'recipe-for-disaster', to: 'barrows-gloves' },
  { from: 'barrows-gloves', to: 'beneath-cursed-sands' },
  { from: 'beneath-cursed-sands', to: 'tombs-of-amascut' },
  { from: 'tombs-of-amascut', to: 'osmumtens-fang' },

  // Row 3: Ranged, Fire Cape & DS2 chain
  { from: 'priest-in-peril', to: 'animal-magnetism' },
  { from: 'animal-magnetism', to: 'avas-accumulator' },
  { from: 'avas-accumulator', to: 'tztok-jad' },
  { from: 'tztok-jad', to: 'fire-cape' },
  { from: 'avas-accumulator', to: 'dragon-slayer-ii' },
  { from: 'fire-cape', to: 'dragon-slayer-ii' },
  { from: 'dragon-slayer-ii', to: 'vorkath' },
  { from: 'vorkath', to: 'avas-assembler' },

  // Row 4: Elven, Barrows, SOTE, CG & Bowfa chain
  { from: 'underground-pass', to: 'ibans-staff' },
  { from: 'ibans-staff', to: 'barrows' },
  { from: 'underground-pass', to: 'song-of-the-elves' },
  { from: 'barrows', to: 'moons-of-peril' },
  { from: 'song-of-the-elves', to: 'corrupted-gauntlet' },
  { from: 'corrupted-gauntlet', to: 'bow-of-faerdhinen' },
  { from: 'bow-of-faerdhinen', to: 'zulrah' },
  { from: 'bow-of-faerdhinen', to: 'tombs-of-amascut' },
  { from: 'bow-of-faerdhinen', to: 'chambers-of-xeric' },

  // Row 5: Early Bossing -> Defender -> Moons -> Slayer
  { from: 'waterfall-quest', to: 'scurrius' },
  { from: 'scurrius', to: 'dragon-defender' },
  { from: 'dragon-defender', to: 'perilous-moons' },
  { from: 'perilous-moons', to: 'moons-of-peril' },
  { from: 'moons-of-peril', to: 'blood-moon-tassets' },
  { from: 'blood-moon-tassets', to: 'slayer-helmet-i' },
];

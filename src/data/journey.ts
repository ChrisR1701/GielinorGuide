import type { GameStage } from '../types/osrs';

export type JourneyNodeKind = 'quest' | 'diary' | 'gear' | 'boss' | 'milestone';

export type JourneyEraId =
  | 'spawn'
  | 'early'
  | 'mid'
  | 'gateways'
  | 'late'
  | 'endgame'
  | 'grandmaster';

export interface JourneyEraDef {
  id: JourneyEraId;
  label: string;
  shortLabel: string;
  cols: [number, number];
}

export interface JourneyNodeDef {
  id: string;
  kind: JourneyNodeKind;
  refId: string; // Maps to QUESTS / DIARIES / GEAR_ITEMS / BOSSES / ACCOUNT_MILESTONES id
  shortLabel: string;
  stage: GameStage;
  era: JourneyEraId;
  col: number; // 0..10 left-to-right progression column
  row: number; // 0..6 vertical track
}

export interface JourneyEdgeDef {
  from: string;
  to: string;
}

export const JOURNEY_ERAS: JourneyEraDef[] = [
  { id: 'spawn', label: 'Era 0: Spawn', shortLabel: 'Spawn', cols: [0, 0] },
  { id: 'early', label: 'Era 1: Early Mobility', shortLabel: 'Early', cols: [1, 2] },
  { id: 'mid', label: 'Era 2: Mid-Game', shortLabel: 'Mid', cols: [3, 4] },
  { id: 'gateways', label: 'Era 3: Gateways & Slayer', shortLabel: 'Gateways', cols: [5, 6] },
  { id: 'late', label: 'Era 4: Late Bossing', shortLabel: 'Late', cols: [7, 7] },
  { id: 'endgame', label: 'Era 5: Raids & Capes', shortLabel: 'Raids', cols: [8, 9] },
  { id: 'grandmaster', label: 'Era 6: Grandmaster', shortLabel: 'Grandmaster', cols: [10, 10] },
];

export const JOURNEY_NODES: JourneyNodeDef[] = [
  // === ROW 0: Mobility, Morytania, Diaries & Account Capstones ===
  { id: 'stronghold-of-security', kind: 'milestone', refId: 'stronghold-of-security', shortLabel: 'Stronghold (10k GP)', stage: 'early', era: 'spawn', col: 0, row: 0 },
  { id: 'ardougne-easy', kind: 'diary', refId: 'ardougne-easy', shortLabel: 'Ardy Cloak 1', stage: 'early', era: 'early', col: 1, row: 0 },
  { id: 'priest-in-peril', kind: 'quest', refId: 'priest-in-peril', shortLabel: 'Priest in Peril', stage: 'early', era: 'early', col: 2, row: 0 },
  { id: 'fairytale-i', kind: 'quest', refId: 'fairytale-i', shortLabel: 'Fairytale I', stage: 'mid', era: 'mid', col: 3, row: 0 },
  { id: 'fairytale-ii', kind: 'quest', refId: 'fairytale-ii', shortLabel: 'Fairy Rings', stage: 'mid', era: 'mid', col: 4, row: 0 },
  { id: 'morytania-hard', kind: 'diary', refId: 'morytania-hard', shortLabel: 'Mory Hard Diary', stage: 'mid', era: 'gateways', col: 5, row: 0 },
  { id: 'sins-of-the-father', kind: 'quest', refId: 'sins-of-the-father', shortLabel: 'Sins of the Father', stage: 'late', era: 'gateways', col: 6, row: 0 },
  { id: 'the-blood-moon-rises', kind: 'quest', refId: 'the-blood-moon-rises', shortLabel: 'Blood Moon Rises', stage: 'late', era: 'late', col: 7, row: 0 },
  { id: 'quest-point-cape', kind: 'milestone', refId: 'quest-point-cape', shortLabel: 'Quest Point Cape', stage: 'late', era: 'endgame', col: 8, row: 0 },
  { id: 'lumbridge-elite', kind: 'diary', refId: 'lumbridge-elite', shortLabel: 'Staffless Fairy Rings', stage: 'endgame', era: 'endgame', col: 9, row: 0 },
  { id: 'max-cape', kind: 'milestone', refId: 'max-cape', shortLabel: 'Max Cape (24 Skills)', stage: 'endgame', era: 'grandmaster', col: 10, row: 0 },

  // === ROW 1: Melee XP -> Monkey Madness -> RFD -> Slayer Bosses -> ToB -> Grandmaster ===
  { id: 'waterfall-quest', kind: 'quest', refId: 'waterfall-quest', shortLabel: 'Waterfall Quest', stage: 'early', era: 'spawn', col: 0, row: 1 },
  { id: 'tree-gnome-village', kind: 'quest', refId: 'tree-gnome-village', shortLabel: 'Spirit Trees', stage: 'early', era: 'early', col: 1, row: 1 },
  { id: 'the-grand-tree', kind: 'quest', refId: 'the-grand-tree', shortLabel: 'The Grand Tree', stage: 'early', era: 'early', col: 2, row: 1 },
  { id: 'monkey-madness-i', kind: 'quest', refId: 'monkey-madness-i', shortLabel: 'Monkey Madness I', stage: 'mid', era: 'mid', col: 3, row: 1 },
  { id: 'dragon-scimitar', kind: 'gear', refId: 'dragon-scimitar', shortLabel: 'Dragon Scimitar', stage: 'mid', era: 'mid', col: 4, row: 1 },
  { id: 'monkey-madness-ii', kind: 'quest', refId: 'monkey-madness-ii', shortLabel: 'Monkey Madness II', stage: 'late', era: 'gateways', col: 5, row: 1 },
  { id: 'araxxor', kind: 'boss', refId: 'araxxor', shortLabel: 'Araxxor (92 Slayer)', stage: 'late', era: 'gateways', col: 6, row: 1 },
  { id: 'amulet-of-rancour', kind: 'gear', refId: 'amulet-of-rancour', shortLabel: 'Amulet of Rancour', stage: 'endgame', era: 'late', col: 7, row: 1 },
  { id: 'theatre-of-blood', kind: 'boss', refId: 'theatre-of-blood', shortLabel: 'Theatre of Blood', stage: 'endgame', era: 'endgame', col: 8, row: 1 },
  { id: 'scythe-of-vitur', kind: 'gear', refId: 'scythe-of-vitur', shortLabel: 'Scythe of Vitur', stage: 'endgame', era: 'endgame', col: 9, row: 1 },
  { id: 'grandmaster-cas', kind: 'milestone', refId: 'grandmaster-cas', shortLabel: 'GM CAs (Zuk Helm)', stage: 'endgame', era: 'grandmaster', col: 10, row: 1 },

  // === ROW 2: Overheads -> Ancients -> Barrows Gloves -> WGS / Yama -> Raid 4 -> Radiant Oathplate ===
  { id: 'the-ides-of-milk', kind: 'quest', refId: 'the-ides-of-milk', shortLabel: 'The Ides of Milk', stage: 'early', era: 'spawn', col: 0, row: 2 },
  { id: 'prayer-43', kind: 'milestone', refId: 'prayer-43', shortLabel: '43 Prayer (Overheads)', stage: 'early', era: 'early', col: 1, row: 2 },
  { id: 'desert-treasure-i', kind: 'quest', refId: 'desert-treasure-i', shortLabel: 'Ancient Magicks', stage: 'mid', era: 'early', col: 2, row: 2 },
  { id: 'recipe-for-disaster', kind: 'quest', refId: 'recipe-for-disaster', shortLabel: 'Recipe for Disaster', stage: 'mid', era: 'mid', col: 3, row: 2 },
  { id: 'barrows-gloves', kind: 'gear', refId: 'barrows-gloves', shortLabel: 'Barrows Gloves', stage: 'mid', era: 'mid', col: 4, row: 2 },
  { id: 'while-guthix-sleeps', kind: 'quest', refId: 'while-guthix-sleeps', shortLabel: 'While Guthix Sleeps', stage: 'late', era: 'gateways', col: 5, row: 2 },
  { id: 'tormented-demons', kind: 'boss', refId: 'tormented-demons', shortLabel: 'Tormented Demons', stage: 'late', era: 'gateways', col: 6, row: 2 },
  { id: 'yama', kind: 'boss', refId: 'yama', shortLabel: 'Yama (Oathplate)', stage: 'late', era: 'late', col: 7, row: 2 },
  { id: 'oathplate-chest', kind: 'gear', refId: 'oathplate-chest', shortLabel: 'Oathplate Armour', stage: 'endgame', era: 'endgame', col: 8, row: 2 },
  { id: 'the-fractured-archive', kind: 'boss', refId: 'the-fractured-archive', shortLabel: 'Fractured Archive', stage: 'endgame', era: 'endgame', col: 9, row: 2 },
  { id: 'yama-contracts-radiant', kind: 'milestone', refId: 'yama-contracts-radiant', shortLabel: 'Radiant Oathplate', stage: 'endgame', era: 'grandmaster', col: 10, row: 2 },

  // === ROW 3: Ranged / Fight Caves -> DS2 / Vorkath / Hydra -> DT2 / Nex -> ToA -> Blorva ===
  { id: 'brutus', kind: 'boss', refId: 'brutus', shortLabel: 'Brutus (Mooleta)', stage: 'early', era: 'spawn', col: 0, row: 3 },
  { id: 'animal-magnetism', kind: 'quest', refId: 'animal-magnetism', shortLabel: 'Animal Magnetism', stage: 'early', era: 'early', col: 1, row: 3 },
  { id: 'avas-accumulator', kind: 'gear', refId: 'avas-accumulator', shortLabel: "Ava's Accumulator", stage: 'early', era: 'early', col: 2, row: 3 },
  { id: 'a-kingdom-divided', kind: 'quest', refId: 'a-kingdom-divided', shortLabel: 'Arceuus Thralls', stage: 'mid', era: 'mid', col: 3, row: 3 },
  { id: 'tztok-jad', kind: 'boss', refId: 'tztok-jad', shortLabel: 'TzTok-Jad (Fire Cape)', stage: 'mid', era: 'mid', col: 4, row: 3 },
  { id: 'dragon-slayer-ii', kind: 'quest', refId: 'dragon-slayer-ii', shortLabel: 'Dragon Slayer II', stage: 'late', era: 'gateways', col: 5, row: 3 },
  { id: 'vorkath', kind: 'boss', refId: 'vorkath', shortLabel: 'Vorkath (Assembler)', stage: 'late', era: 'gateways', col: 6, row: 3 },
  { id: 'dt2-bosses', kind: 'boss', refId: 'dt2-bosses', shortLabel: 'DT2 Forgotten Four', stage: 'late', era: 'late', col: 7, row: 3 },
  { id: 'tombs-of-amascut', kind: 'boss', refId: 'tombs-of-amascut', shortLabel: 'Tombs of Amascut', stage: 'endgame', era: 'endgame', col: 8, row: 3 },
  { id: 'tumekens-shadow', kind: 'gear', refId: 'tumekens-shadow', shortLabel: "Tumeken's Shadow", stage: 'endgame', era: 'endgame', col: 9, row: 3 },
  { id: 'awakened-dt2-blorva', kind: 'milestone', refId: 'awakened-dt2-blorva', shortLabel: 'Awakened DT2 (Blorva)', stage: 'endgame', era: 'grandmaster', col: 10, row: 3 },

  // === ROW 4: Elven / Magic -> Barrows -> Royal Titans -> SOTE / CG / Bowfa -> CoX -> Inferno ===
  { id: 'bone-voyage', kind: 'quest', refId: 'bone-voyage', shortLabel: 'Fossil Island', stage: 'early', era: 'spawn', col: 0, row: 4 },
  { id: 'underground-pass', kind: 'quest', refId: 'underground-pass', shortLabel: 'Underground Pass', stage: 'early', era: 'early', col: 1, row: 4 },
  { id: 'barrows', kind: 'boss', refId: 'barrows', shortLabel: 'Barrows', stage: 'early', era: 'early', col: 2, row: 4 },
  { id: 'medium-cas', kind: 'milestone', refId: 'medium-cas', shortLabel: 'Medium CAs (Hilt 2)', stage: 'mid', era: 'mid', col: 3, row: 4 },
  { id: 'royal-titans', kind: 'boss', refId: 'royal-titans', shortLabel: 'Royal Titans', stage: 'mid', era: 'mid', col: 4, row: 4 },
  { id: 'song-of-the-elves', kind: 'quest', refId: 'song-of-the-elves', shortLabel: 'Song of the Elves', stage: 'late', era: 'gateways', col: 5, row: 4 },
  { id: 'corrupted-gauntlet', kind: 'boss', refId: 'corrupted-gauntlet', shortLabel: 'Corrupted Gauntlet', stage: 'late', era: 'gateways', col: 6, row: 4 },
  { id: 'bow-of-faerdhinen', kind: 'gear', refId: 'bow-of-faerdhinen', shortLabel: 'Bowfa + Crystal', stage: 'late', era: 'late', col: 7, row: 4 },
  { id: 'chambers-of-xeric', kind: 'boss', refId: 'chambers-of-xeric', shortLabel: 'Chambers of Xeric', stage: 'endgame', era: 'endgame', col: 8, row: 4 },
  { id: 'tzkal-zuk', kind: 'boss', refId: 'tzkal-zuk', shortLabel: 'The Inferno (Zuk)', stage: 'endgame', era: 'endgame', col: 9, row: 4 },

  // === ROW 5: Varlamore -> Moons of Peril -> The Final Dawn -> Doom of Mokhaiotl -> Colosseum ===
  { id: 'children-of-the-sun', kind: 'quest', refId: 'children-of-the-sun', shortLabel: 'Children of the Sun', stage: 'early', era: 'spawn', col: 0, row: 5 },
  { id: 'scurrius', kind: 'boss', refId: 'scurrius', shortLabel: 'Scurrius', stage: 'early', era: 'early', col: 1, row: 5 },
  { id: 'dragon-defender', kind: 'gear', refId: 'dragon-defender', shortLabel: 'Dragon Defender', stage: 'mid', era: 'early', col: 2, row: 5 },
  { id: 'perilous-moons', kind: 'quest', refId: 'perilous-moons', shortLabel: 'Perilous Moons', stage: 'mid', era: 'mid', col: 3, row: 5 },
  { id: 'moons-of-peril', kind: 'boss', refId: 'moons-of-peril', shortLabel: 'Moons of Peril', stage: 'mid', era: 'mid', col: 4, row: 5 },
  { id: 'the-heart-of-darkness', kind: 'quest', refId: 'the-heart-of-darkness', shortLabel: 'Heart of Darkness', stage: 'mid', era: 'gateways', col: 5, row: 5 },
  { id: 'the-final-dawn', kind: 'quest', refId: 'the-final-dawn', shortLabel: 'The Final Dawn', stage: 'late', era: 'gateways', col: 6, row: 5 },
  { id: 'doom-of-mokhaiotl', kind: 'boss', refId: 'doom-of-mokhaiotl', shortLabel: 'Doom of Mokhaiotl', stage: 'endgame', era: 'late', col: 7, row: 5 },
  { id: 'avernic-treads', kind: 'gear', refId: 'avernic-treads', shortLabel: 'Avernic Treads', stage: 'endgame', era: 'endgame', col: 8, row: 5 },
  { id: 'sol-heredit', kind: 'boss', refId: 'sol-heredit', shortLabel: 'Fortis Colosseum', stage: 'endgame', era: 'endgame', col: 9, row: 5 },

  // === ROW 6: Sailing, Infrastructure (Graceful / POH / Piety / Prayers) & Hydra/Nex ===
  { id: 'pandemonium', kind: 'quest', refId: 'pandemonium', shortLabel: 'Pandemonium (Sailing)', stage: 'early', era: 'spawn', col: 0, row: 6 },
  { id: 'graceful-outfit', kind: 'milestone', refId: 'graceful-outfit', shortLabel: 'Graceful Outfit', stage: 'early', era: 'early', col: 1, row: 6 },
  { id: 'poh-50', kind: 'milestone', refId: 'poh-50', shortLabel: '50 Con (POH Hub)', stage: 'mid', era: 'early', col: 2, row: 6 },
  { id: 'troubled-tortugans', kind: 'quest', refId: 'troubled-tortugans', shortLabel: 'Troubled Tortugans', stage: 'mid', era: 'mid', col: 3, row: 6 },
  { id: 'piety-prayer', kind: 'milestone', refId: 'piety-prayer', shortLabel: '70 Prayer (Piety)', stage: 'mid', era: 'mid', col: 4, row: 6 },
  { id: 'max-poh-83', kind: 'milestone', refId: 'max-poh-83', shortLabel: '83 Con (Max POH)', stage: 'late', era: 'gateways', col: 5, row: 6 },
  { id: 'alchemical-hydra', kind: 'boss', refId: 'alchemical-hydra', shortLabel: 'Alchemical Hydra', stage: 'late', era: 'gateways', col: 6, row: 6 },
  { id: 'rigour-augury', kind: 'milestone', refId: 'rigour-augury', shortLabel: 'Rigour & Augury', stage: 'late', era: 'late', col: 7, row: 6 },
  { id: 'nex', kind: 'boss', refId: 'nex', shortLabel: 'Nex (Torva)', stage: 'late', era: 'endgame', col: 8, row: 6 },
  { id: 'dizanas-quiver', kind: 'gear', refId: 'dizanas-quiver', shortLabel: "Dizana's Quiver", stage: 'endgame', era: 'endgame', col: 9, row: 6 },
];

export const JOURNEY_EDGES: JourneyEdgeDef[] = [
  // Row 0: Mobility & Morytania chain
  { from: 'stronghold-of-security', to: 'ardougne-easy' },
  { from: 'ardougne-easy', to: 'priest-in-peril' },
  { from: 'priest-in-peril', to: 'fairytale-i' },
  { from: 'fairytale-i', to: 'fairytale-ii' },
  { from: 'priest-in-peril', to: 'morytania-hard' },
  { from: 'morytania-hard', to: 'sins-of-the-father' },
  { from: 'sins-of-the-father', to: 'the-blood-moon-rises' },
  { from: 'the-blood-moon-rises', to: 'quest-point-cape' },
  { from: 'song-of-the-elves', to: 'quest-point-cape' },
  { from: 'quest-point-cape', to: 'lumbridge-elite' },
  { from: 'fairytale-ii', to: 'lumbridge-elite' },
  { from: 'lumbridge-elite', to: 'max-cape' },

  // Row 1: Gnome -> Monkey Madness -> Slayer -> ToB -> GM CAs
  { from: 'waterfall-quest', to: 'tree-gnome-village' },
  { from: 'tree-gnome-village', to: 'the-grand-tree' },
  { from: 'the-grand-tree', to: 'monkey-madness-i' },
  { from: 'monkey-madness-i', to: 'dragon-scimitar' },
  { from: 'monkey-madness-i', to: 'monkey-madness-ii' },
  { from: 'monkey-madness-ii', to: 'araxxor' },
  { from: 'araxxor', to: 'amulet-of-rancour' },
  { from: 'amulet-of-rancour', to: 'theatre-of-blood' },
  { from: 'theatre-of-blood', to: 'scythe-of-vitur' },
  { from: 'scythe-of-vitur', to: 'grandmaster-cas' },

  // Row 2: Overheads -> Ancients -> RFD -> WGS -> Yama -> Raid 4 -> Radiant Oathplate
  { from: 'the-ides-of-milk', to: 'brutus' },
  { from: 'stronghold-of-security', to: 'prayer-43' },
  { from: 'prayer-43', to: 'desert-treasure-i' },
  { from: 'desert-treasure-i', to: 'recipe-for-disaster' },
  { from: 'monkey-madness-i', to: 'recipe-for-disaster' },
  { from: 'recipe-for-disaster', to: 'barrows-gloves' },
  { from: 'barrows-gloves', to: 'while-guthix-sleeps' },
  { from: 'while-guthix-sleeps', to: 'tormented-demons' },
  { from: 'tormented-demons', to: 'yama' },
  { from: 'a-kingdom-divided', to: 'yama' },
  { from: 'yama', to: 'oathplate-chest' },
  { from: 'oathplate-chest', to: 'the-fractured-archive' },
  { from: 'while-guthix-sleeps', to: 'the-fractured-archive' },
  { from: 'oathplate-chest', to: 'yama-contracts-radiant' },

  // Row 3: Ranged -> Fight Caves -> DS2 -> Vorkath -> DT2 -> ToA -> Blorva
  { from: 'priest-in-peril', to: 'animal-magnetism' },
  { from: 'animal-magnetism', to: 'avas-accumulator' },
  { from: 'avas-accumulator', to: 'tztok-jad' },
  { from: 'prayer-43', to: 'tztok-jad' },
  { from: 'tztok-jad', to: 'dragon-slayer-ii' },
  { from: 'avas-accumulator', to: 'dragon-slayer-ii' },
  { from: 'dragon-slayer-ii', to: 'vorkath' },
  { from: 'desert-treasure-i', to: 'dt2-bosses' },
  { from: 'vorkath', to: 'dt2-bosses' },
  { from: 'dt2-bosses', to: 'tombs-of-amascut' },
  { from: 'tombs-of-amascut', to: 'tumekens-shadow' },
  { from: 'dt2-bosses', to: 'awakened-dt2-blorva' },
  { from: 'nex', to: 'awakened-dt2-blorva' },

  // Row 4: Elven -> Barrows -> Royal Titans -> SOTE -> CG -> Bowfa -> CoX -> Inferno
  { from: 'underground-pass', to: 'barrows' },
  { from: 'barrows', to: 'medium-cas' },
  { from: 'medium-cas', to: 'royal-titans' },
  { from: 'underground-pass', to: 'song-of-the-elves' },
  { from: 'royal-titans', to: 'corrupted-gauntlet' },
  { from: 'song-of-the-elves', to: 'corrupted-gauntlet' },
  { from: 'corrupted-gauntlet', to: 'bow-of-faerdhinen' },
  { from: 'bow-of-faerdhinen', to: 'chambers-of-xeric' },
  { from: 'bow-of-faerdhinen', to: 'tombs-of-amascut' },
  { from: 'bow-of-faerdhinen', to: 'nex' },
  { from: 'chambers-of-xeric', to: 'tzkal-zuk' },
  { from: 'tzkal-zuk', to: 'grandmaster-cas' },

  // Row 5: Varlamore -> Scurrius -> Defender -> Moons -> Final Dawn -> Doom -> Colosseum
  { from: 'waterfall-quest', to: 'scurrius' },
  { from: 'prayer-43', to: 'scurrius' },
  { from: 'scurrius', to: 'dragon-defender' },
  { from: 'children-of-the-sun', to: 'perilous-moons' },
  { from: 'dragon-defender', to: 'perilous-moons' },
  { from: 'barrows', to: 'moons-of-peril' },
  { from: 'perilous-moons', to: 'moons-of-peril' },
  { from: 'children-of-the-sun', to: 'the-heart-of-darkness' },
  { from: 'the-heart-of-darkness', to: 'the-final-dawn' },
  { from: 'moons-of-peril', to: 'the-final-dawn' },
  { from: 'the-final-dawn', to: 'doom-of-mokhaiotl' },
  { from: 'doom-of-mokhaiotl', to: 'avernic-treads' },
  { from: 'avernic-treads', to: 'sol-heredit' },
  { from: 'sol-heredit', to: 'dizanas-quiver' },

  // Row 6: Sailing & Account Infrastructure
  { from: 'pandemonium', to: 'troubled-tortugans' },
  { from: 'priest-in-peril', to: 'graceful-outfit' },
  { from: 'poh-50', to: 'max-poh-83' },
  { from: 'prayer-43', to: 'piety-prayer' },
  { from: 'piety-prayer', to: 'moons-of-peril' },
  { from: 'piety-prayer', to: 'rigour-augury' },
  { from: 'dragon-slayer-ii', to: 'alchemical-hydra' },
  { from: 'alchemical-hydra', to: 'chambers-of-xeric' },
  { from: 'chambers-of-xeric', to: 'rigour-augury' },
  { from: 'rigour-augury', to: 'tzkal-zuk' },
  { from: 'rigour-augury', to: 'sol-heredit' },
];

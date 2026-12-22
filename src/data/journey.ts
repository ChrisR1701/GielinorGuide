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
  xStart: number;
  xEnd: number;
}

export interface JourneyNodeDef {
  id: string;
  kind: JourneyNodeKind;
  refId: string; // Maps to QUESTS / DIARIES / GEAR_ITEMS / BOSSES / ACCOUNT_MILESTONES id
  shortLabel: string;
  stage: GameStage;
  era: JourneyEraId;
  /** Organic canvas coordinates (px) for spacious, non-uniform constellation layout */
  x: number;
  y: number;
}

export interface JourneyEdgeDef {
  from: string;
  to: string;
}

export const JOURNEY_CANVAS = {
  width: 3420,
  height: 1260,
  nodeW: 176,
  nodeH: 64,
};

export const JOURNEY_ERAS: JourneyEraDef[] = [
  { id: 'spawn', label: 'Era 0: Spawn', shortLabel: 'Spawn', xStart: 24, xEnd: 310 },
  { id: 'early', label: 'Era 1: Early Mobility', shortLabel: 'Early', xStart: 326, xEnd: 920 },
  { id: 'mid', label: 'Era 2: Mid-Game', shortLabel: 'Mid', xStart: 936, xEnd: 1540 },
  { id: 'gateways', label: 'Era 3: Gateways & Slayer', shortLabel: 'Gateways', xStart: 1556, xEnd: 2150 },
  { id: 'late', label: 'Era 4: Late Bossing', shortLabel: 'Late', xStart: 2166, xEnd: 2510 },
  { id: 'endgame', label: 'Era 5: Raids & Capes', shortLabel: 'Raids', xStart: 2526, xEnd: 3060 },
  { id: 'grandmaster', label: 'Era 6: Grandmaster', shortLabel: 'Grandmaster', xStart: 3076, xEnd: 3396 },
];

export const JOURNEY_NODES: JourneyNodeDef[] = [
  // =========================================================================
  // NORTHERN ARC — Mobility, Morytania, Diaries & Account Capstones (y: 65..220)
  // =========================================================================
  { id: 'stronghold-of-security', kind: 'milestone', refId: 'stronghold-of-security', shortLabel: 'Stronghold (10k GP)', stage: 'early', era: 'spawn', x: 56, y: 110 },
  { id: 'ardougne-easy', kind: 'diary', refId: 'ardougne-easy', shortLabel: 'Ardy Cloak 1', stage: 'early', era: 'early', x: 365, y: 78 },
  { id: 'priest-in-peril', kind: 'quest', refId: 'priest-in-peril', shortLabel: 'Priest in Peril', stage: 'early', era: 'early', x: 660, y: 112 },
  { id: 'fairytale-i', kind: 'quest', refId: 'fairytale-i', shortLabel: 'Fairytale I', stage: 'mid', era: 'mid', x: 970, y: 76 },
  { id: 'fairytale-ii', kind: 'quest', refId: 'fairytale-ii', shortLabel: 'Fairy Rings', stage: 'mid', era: 'mid', x: 1275, y: 68 },
  { id: 'morytania-hard', kind: 'diary', refId: 'morytania-hard', shortLabel: 'Mory Hard Diary', stage: 'mid', era: 'gateways', x: 1595, y: 145 },
  { id: 'sins-of-the-father', kind: 'quest', refId: 'sins-of-the-father', shortLabel: 'Sins of the Father', stage: 'late', era: 'gateways', x: 1900, y: 118 },
  { id: 'the-blood-moon-rises', kind: 'quest', refId: 'the-blood-moon-rises', shortLabel: 'Blood Moon Rises', stage: 'late', era: 'late', x: 2220, y: 100 },
  { id: 'quest-point-cape', kind: 'milestone', refId: 'quest-point-cape', shortLabel: 'Quest Point Cape', stage: 'late', era: 'endgame', x: 2560, y: 84 },
  { id: 'lumbridge-elite', kind: 'diary', refId: 'lumbridge-elite', shortLabel: 'Staffless Fairy Rings', stage: 'endgame', era: 'endgame', x: 2845, y: 76 },
  { id: 'max-cape', kind: 'milestone', refId: 'max-cape', shortLabel: 'Max Cape (24 Skills)', stage: 'endgame', era: 'grandmaster', x: 3145, y: 92 },

  // =========================================================================
  // UPPER-MID ARC — Melee XP, Gnome/MM, RFD, Slayer Bosses & ToB (y: 250..465)
  // =========================================================================
  { id: 'waterfall-quest', kind: 'quest', refId: 'waterfall-quest', shortLabel: 'Waterfall Quest', stage: 'early', era: 'spawn', x: 78, y: 285 },
  { id: 'tree-gnome-village', kind: 'quest', refId: 'tree-gnome-village', shortLabel: 'Spirit Trees', stage: 'early', era: 'early', x: 390, y: 245 },
  { id: 'the-grand-tree', kind: 'quest', refId: 'the-grand-tree', shortLabel: 'The Grand Tree', stage: 'early', era: 'early', x: 695, y: 268 },
  { id: 'monkey-madness-i', kind: 'quest', refId: 'monkey-madness-i', shortLabel: 'Monkey Madness I', stage: 'mid', era: 'mid', x: 1005, y: 248 },
  { id: 'dragon-scimitar', kind: 'gear', refId: 'dragon-scimitar', shortLabel: 'Dragon Scimitar', stage: 'mid', era: 'mid', x: 1320, y: 215 },
  { id: 'monkey-madness-ii', kind: 'quest', refId: 'monkey-madness-ii', shortLabel: 'Monkey Madness II', stage: 'late', era: 'gateways', x: 1620, y: 280 },
  { id: 'araxxor', kind: 'boss', refId: 'araxxor', shortLabel: 'Araxxor (92 Slayer)', stage: 'late', era: 'gateways', x: 1925, y: 255 },
  { id: 'amulet-of-rancour', kind: 'gear', refId: 'amulet-of-rancour', shortLabel: 'Amulet of Rancour', stage: 'endgame', era: 'late', x: 2245, y: 248 },
  { id: 'theatre-of-blood', kind: 'boss', refId: 'theatre-of-blood', shortLabel: 'Theatre of Blood', stage: 'endgame', era: 'endgame', x: 2575, y: 235 },
  { id: 'scythe-of-vitur', kind: 'gear', refId: 'scythe-of-vitur', shortLabel: 'Scythe of Vitur', stage: 'endgame', era: 'endgame', x: 2860, y: 220 },
  { id: 'grandmaster-cas', kind: 'milestone', refId: 'grandmaster-cas', shortLabel: 'GM CAs (Zuk Helm)', stage: 'endgame', era: 'grandmaster', x: 3165, y: 285 },

  // =========================================================================
  // HEARTLINE — Overheads -> Ancients -> Barrows Gloves -> WGS -> Yama -> Raid 4 (y: 390..560)
  // =========================================================================
  { id: 'the-ides-of-milk', kind: 'quest', refId: 'the-ides-of-milk', shortLabel: 'The Ides of Milk', stage: 'early', era: 'spawn', x: 48, y: 455 },
  { id: 'prayer-43', kind: 'milestone', refId: 'prayer-43', shortLabel: '43 Prayer (Overheads)', stage: 'early', era: 'early', x: 365, y: 410 },
  { id: 'desert-treasure-i', kind: 'quest', refId: 'desert-treasure-i', shortLabel: 'Ancient Magicks', stage: 'mid', era: 'early', x: 675, y: 428 },
  { id: 'recipe-for-disaster', kind: 'quest', refId: 'recipe-for-disaster', shortLabel: 'Recipe for Disaster', stage: 'mid', era: 'mid', x: 990, y: 398 },
  { id: 'barrows-gloves', kind: 'gear', refId: 'barrows-gloves', shortLabel: 'Barrows Gloves', stage: 'mid', era: 'mid', x: 1300, y: 378 },
  { id: 'while-guthix-sleeps', kind: 'quest', refId: 'while-guthix-sleeps', shortLabel: 'While Guthix Sleeps', stage: 'late', era: 'gateways', x: 1600, y: 425 },
  { id: 'tormented-demons', kind: 'boss', refId: 'tormented-demons', shortLabel: 'Tormented Demons', stage: 'late', era: 'gateways', x: 1905, y: 405 },
  { id: 'yama', kind: 'boss', refId: 'yama', shortLabel: 'Yama (Oathplate)', stage: 'late', era: 'late', x: 2230, y: 395 },
  { id: 'oathplate-chest', kind: 'gear', refId: 'oathplate-chest', shortLabel: 'Oathplate Armour', stage: 'endgame', era: 'endgame', x: 2560, y: 388 },
  { id: 'the-fractured-archive', kind: 'boss', refId: 'the-fractured-archive', shortLabel: 'Fractured Archive', stage: 'endgame', era: 'endgame', x: 2855, y: 365 },
  { id: 'yama-contracts-radiant', kind: 'milestone', refId: 'yama-contracts-radiant', shortLabel: 'Radiant Oathplate', stage: 'endgame', era: 'grandmaster', x: 3140, y: 475 },

  // =========================================================================
  // CENTRAL-SOUTH — Ranged, Thralls, Fight Caves, DS2, DT2 & ToA (y: 550..720)
  // =========================================================================
  { id: 'brutus', kind: 'boss', refId: 'brutus', shortLabel: 'Brutus (Mooleta)', stage: 'early', era: 'spawn', x: 96, y: 580 },
  { id: 'animal-magnetism', kind: 'quest', refId: 'animal-magnetism', shortLabel: 'Animal Magnetism', stage: 'early', era: 'early', x: 390, y: 565 },
  { id: 'avas-accumulator', kind: 'gear', refId: 'avas-accumulator', shortLabel: "Ava's Accumulator", stage: 'early', era: 'early', x: 690, y: 585 },
  { id: 'a-kingdom-divided', kind: 'quest', refId: 'a-kingdom-divided', shortLabel: 'Arceuus Thralls', stage: 'mid', era: 'mid', x: 1015, y: 540 },
  { id: 'tztok-jad', kind: 'boss', refId: 'tztok-jad', shortLabel: 'TzTok-Jad (Fire Cape)', stage: 'mid', era: 'mid', x: 1320, y: 545 },
  { id: 'dragon-slayer-ii', kind: 'quest', refId: 'dragon-slayer-ii', shortLabel: 'Dragon Slayer II', stage: 'late', era: 'gateways', x: 1625, y: 585 },
  { id: 'vorkath', kind: 'boss', refId: 'vorkath', shortLabel: 'Vorkath (Assembler)', stage: 'late', era: 'gateways', x: 1930, y: 560 },
  { id: 'dt2-bosses', kind: 'boss', refId: 'dt2-bosses', shortLabel: 'DT2 Forgotten Four', stage: 'late', era: 'late', x: 2245, y: 555 },
  { id: 'tombs-of-amascut', kind: 'boss', refId: 'tombs-of-amascut', shortLabel: 'Tombs of Amascut', stage: 'endgame', era: 'endgame', x: 2575, y: 545 },
  { id: 'tumekens-shadow', kind: 'gear', refId: 'tumekens-shadow', shortLabel: "Tumeken's Shadow", stage: 'endgame', era: 'endgame', x: 2865, y: 525 },
  { id: 'awakened-dt2-blorva', kind: 'milestone', refId: 'awakened-dt2-blorva', shortLabel: 'Awakened DT2 (Blorva)', stage: 'endgame', era: 'grandmaster', x: 3155, y: 660 },

  // =========================================================================
  // LOWER-MID — Elven, Barrows, Royal Titans, SOTE, CG, Bowfa, CoX & Inferno (y: 720..880)
  // =========================================================================
  { id: 'bone-voyage', kind: 'quest', refId: 'bone-voyage', shortLabel: 'Fossil Island', stage: 'early', era: 'spawn', x: 52, y: 745 },
  { id: 'underground-pass', kind: 'quest', refId: 'underground-pass', shortLabel: 'Underground Pass', stage: 'early', era: 'early', x: 360, y: 730 },
  { id: 'barrows', kind: 'boss', refId: 'barrows', shortLabel: 'Barrows', stage: 'early', era: 'early', x: 665, y: 750 },
  { id: 'medium-cas', kind: 'milestone', refId: 'medium-cas', shortLabel: 'Medium CAs (Hilt 2)', stage: 'mid', era: 'mid', x: 980, y: 710 },
  { id: 'royal-titans', kind: 'boss', refId: 'royal-titans', shortLabel: 'Royal Titans', stage: 'mid', era: 'mid', x: 1295, y: 725 },
  { id: 'song-of-the-elves', kind: 'quest', refId: 'song-of-the-elves', shortLabel: 'Song of the Elves', stage: 'late', era: 'gateways', x: 1595, y: 755 },
  { id: 'corrupted-gauntlet', kind: 'boss', refId: 'corrupted-gauntlet', shortLabel: 'Corrupted Gauntlet', stage: 'late', era: 'gateways', x: 1900, y: 730 },
  { id: 'bow-of-faerdhinen', kind: 'gear', refId: 'bow-of-faerdhinen', shortLabel: 'Bowfa + Crystal', stage: 'late', era: 'late', x: 2225, y: 720 },
  { id: 'chambers-of-xeric', kind: 'boss', refId: 'chambers-of-xeric', shortLabel: 'Chambers of Xeric', stage: 'endgame', era: 'endgame', x: 2560, y: 715 },
  { id: 'tzkal-zuk', kind: 'boss', refId: 'tzkal-zuk', shortLabel: 'The Inferno (Zuk)', stage: 'endgame', era: 'endgame', x: 2855, y: 705 },

  // =========================================================================
  // VARLAMORE ARC — Children of the Sun -> Moons -> Final Dawn -> Doom -> Colosseum (y: 890..1040)
  // =========================================================================
  { id: 'children-of-the-sun', kind: 'quest', refId: 'children-of-the-sun', shortLabel: 'Children of the Sun', stage: 'early', era: 'spawn', x: 82, y: 920 },
  { id: 'scurrius', kind: 'boss', refId: 'scurrius', shortLabel: 'Scurrius', stage: 'early', era: 'early', x: 395, y: 895 },
  { id: 'dragon-defender', kind: 'gear', refId: 'dragon-defender', shortLabel: 'Dragon Defender', stage: 'mid', era: 'early', x: 700, y: 925 },
  { id: 'perilous-moons', kind: 'quest', refId: 'perilous-moons', shortLabel: 'Perilous Moons', stage: 'mid', era: 'mid', x: 1010, y: 885 },
  { id: 'moons-of-peril', kind: 'boss', refId: 'moons-of-peril', shortLabel: 'Moons of Peril', stage: 'mid', era: 'mid', x: 1320, y: 910 },
  { id: 'the-heart-of-darkness', kind: 'quest', refId: 'the-heart-of-darkness', shortLabel: 'Heart of Darkness', stage: 'mid', era: 'gateways', x: 1625, y: 935 },
  { id: 'the-final-dawn', kind: 'quest', refId: 'the-final-dawn', shortLabel: 'The Final Dawn', stage: 'late', era: 'gateways', x: 1930, y: 900 },
  { id: 'doom-of-mokhaiotl', kind: 'boss', refId: 'doom-of-mokhaiotl', shortLabel: 'Doom of Mokhaiotl', stage: 'endgame', era: 'late', x: 2245, y: 895 },
  { id: 'avernic-treads', kind: 'gear', refId: 'avernic-treads', shortLabel: 'Avernic Treads', stage: 'endgame', era: 'endgame', x: 2575, y: 890 },
  { id: 'sol-heredit', kind: 'boss', refId: 'sol-heredit', shortLabel: 'Fortis Colosseum', stage: 'endgame', era: 'endgame', x: 2860, y: 885 },

  // =========================================================================
  // SOUTHERN ARC — Sailing, POH, Prayers, Hydra, Nex & Quiver (y: 1065..1180)
  // =========================================================================
  { id: 'pandemonium', kind: 'quest', refId: 'pandemonium', shortLabel: 'Pandemonium (Sailing)', stage: 'early', era: 'spawn', x: 54, y: 1110 },
  { id: 'graceful-outfit', kind: 'milestone', refId: 'graceful-outfit', shortLabel: 'Graceful Outfit', stage: 'early', era: 'early', x: 365, y: 1085 },
  { id: 'poh-50', kind: 'milestone', refId: 'poh-50', shortLabel: '50 Con (POH Hub)', stage: 'mid', era: 'early', x: 670, y: 1120 },
  { id: 'troubled-tortugans', kind: 'quest', refId: 'troubled-tortugans', shortLabel: 'Troubled Tortugans', stage: 'mid', era: 'mid', x: 985, y: 1075 },
  { id: 'piety-prayer', kind: 'milestone', refId: 'piety-prayer', shortLabel: '70 Prayer (Piety)', stage: 'mid', era: 'mid', x: 1290, y: 1110 },
  { id: 'max-poh-83', kind: 'milestone', refId: 'max-poh-83', shortLabel: '83 Con (Max POH)', stage: 'late', era: 'gateways', x: 1600, y: 1115 },
  { id: 'alchemical-hydra', kind: 'boss', refId: 'alchemical-hydra', shortLabel: 'Alchemical Hydra', stage: 'late', era: 'gateways', x: 1915, y: 1085 },
  { id: 'rigour-augury', kind: 'milestone', refId: 'rigour-augury', shortLabel: 'Rigour & Augury', stage: 'late', era: 'late', x: 2230, y: 1085 },
  { id: 'nex', kind: 'boss', refId: 'nex', shortLabel: 'Nex (Torva)', stage: 'late', era: 'endgame', x: 2565, y: 1080 },
  { id: 'dizanas-quiver', kind: 'gear', refId: 'dizanas-quiver', shortLabel: "Dizana's Quiver", stage: 'endgame', era: 'endgame', x: 2860, y: 1075 },
];

export const JOURNEY_EDGES: JourneyEdgeDef[] = [
  // Northern Arc: Mobility & Morytania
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

  // Upper-Mid Arc: Gnome -> Monkey Madness -> Slayer -> ToB -> GM CAs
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

  // Heartline: Overheads -> Ancients -> RFD -> WGS -> Yama -> Raid 4 -> Radiant Oathplate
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

  // Central-South: Ranged -> Fight Caves -> DS2 -> Vorkath -> DT2 -> ToA -> Blorva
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

  // Lower-Mid: Elven -> Barrows -> Royal Titans -> SOTE -> CG -> Bowfa -> CoX -> Inferno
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

  // Varlamore Arc: Scurrius -> Defender -> Moons -> Final Dawn -> Doom -> Colosseum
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

  // Southern Arc: Sailing & Account Infrastructure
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

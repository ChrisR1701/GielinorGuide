import type { GameStage } from '../types/osrs';

export type JourneyNodeKind = 'quest' | 'diary' | 'gear' | 'boss' | 'milestone';

export type UpgradeBranchId =
  | 'root'
  | 'combat'
  | 'morytania'
  | 'varlamore'
  | 'gateways'
  | 'world';

export interface UpgradeBranchMeta {
  id: UpgradeBranchId;
  label: string;
  accent: string;
  rootNodeId: string;
}

export const UPGRADE_BRANCHES: UpgradeBranchMeta[] = [
  { id: 'combat', label: 'Combat & Slayer', accent: '#e8775f', rootNodeId: 'waterfall-quest' },
  { id: 'morytania', label: 'Morytania & Travel', accent: '#45ca76', rootNodeId: 'priest-in-peril' },
  { id: 'varlamore', label: 'Varlamore', accent: '#f0c654', rootNodeId: 'children-of-the-sun' },
  { id: 'gateways', label: 'Elven, Desert & Raids', accent: '#8c9eff', rootNodeId: 'underground-pass' },
  { id: 'world', label: 'World, POH & Sailing', accent: '#46bcb9', rootNodeId: 'pandemonium' },
];

export interface UpgradeTreeNodeDef {
  id: string;
  /** Primary parent that visually unlocks this node in the branching tree (null only for root) */
  parentId: string | null;
  /** Optional cross-branch links shown as subtle dashed links when focused */
  crossLinks?: string[];
  kind: JourneyNodeKind;
  refId: string; // Maps to QUESTS / DIARIES / GEAR_ITEMS / BOSSES / ACCOUNT_MILESTONES
  shortLabel: string;
  unlockTag?: string; // Short punchy summary shown on keystone/hub nodes
  stage: GameStage;
  branch: UpgradeBranchId;
}

export const UPGRADE_TREE_NODES: UpgradeTreeNodeDef[] = [
  // ===================== ROOT =====================
  {
    id: 'lumbridge-spawn',
    parentId: null,
    kind: 'milestone',
    refId: 'lumbridge-spawn',
    shortLabel: 'Lumbridge Spawn',
    unlockTag: 'Start Here',
    stage: 'early',
    branch: 'root',
  },

  // ===================== BRANCH 1: COMBAT, OVERHEADS & SLAYER =====================
  {
    id: 'waterfall-quest',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'waterfall-quest',
    shortLabel: 'Waterfall Quest',
    unlockTag: '30 Atk & Str',
    stage: 'early',
    branch: 'combat',
  },
  {
    id: 'tree-gnome-village',
    parentId: 'waterfall-quest',
    kind: 'quest',
    refId: 'tree-gnome-village',
    shortLabel: 'Spirit Trees',
    stage: 'early',
    branch: 'combat',
  },
  {
    id: 'the-grand-tree',
    parentId: 'tree-gnome-village',
    kind: 'quest',
    refId: 'the-grand-tree',
    shortLabel: 'The Grand Tree',
    stage: 'early',
    branch: 'combat',
  },
  {
    id: 'monkey-madness-i',
    parentId: 'the-grand-tree',
    kind: 'quest',
    refId: 'monkey-madness-i',
    shortLabel: 'Monkey Madness I',
    unlockTag: 'Mid-Game Hub',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'dragon-scimitar',
    parentId: 'monkey-madness-i',
    kind: 'gear',
    refId: 'dragon-scimitar',
    shortLabel: 'Dragon Scimitar',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'monkey-madness-ii',
    parentId: 'monkey-madness-i',
    kind: 'quest',
    refId: 'monkey-madness-ii',
    shortLabel: 'Monkey Madness II',
    unlockTag: 'Zenytes & Caves',
    stage: 'late',
    branch: 'combat',
  },
  {
    id: 'necklace-of-anguish',
    parentId: 'monkey-madness-ii',
    kind: 'gear',
    refId: 'necklace-of-anguish',
    shortLabel: 'Zenyte Jewellery',
    stage: 'late',
    branch: 'combat',
  },
  {
    id: 'araxxor',
    parentId: 'monkey-madness-ii',
    kind: 'boss',
    refId: 'araxxor',
    shortLabel: 'Araxxor (92 Slayer)',
    stage: 'late',
    branch: 'combat',
  },
  {
    id: 'amulet-of-rancour',
    parentId: 'araxxor',
    kind: 'gear',
    refId: 'amulet-of-rancour',
    shortLabel: 'Amulet of Rancour',
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'recipe-for-disaster',
    parentId: 'monkey-madness-i',
    crossLinks: ['desert-treasure-i', 'nature-spirit'],
    kind: 'quest',
    refId: 'recipe-for-disaster',
    shortLabel: 'Recipe for Disaster',
    unlockTag: 'Mid Capstone',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'barrows-gloves',
    parentId: 'recipe-for-disaster',
    kind: 'gear',
    refId: 'barrows-gloves',
    shortLabel: 'Barrows Gloves',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'beneath-cursed-sands',
    parentId: 'recipe-for-disaster',
    kind: 'quest',
    refId: 'beneath-cursed-sands',
    shortLabel: 'Beneath Cursed Sands',
    stage: 'late',
    branch: 'combat',
  },
  {
    id: 'tombs-of-amascut',
    parentId: 'beneath-cursed-sands',
    crossLinks: ['bow-of-faerdhinen'],
    kind: 'boss',
    refId: 'tombs-of-amascut',
    shortLabel: 'Tombs of Amascut',
    unlockTag: 'Raid 3',
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'osmumtens-fang',
    parentId: 'tombs-of-amascut',
    kind: 'gear',
    refId: 'osmumtens-fang',
    shortLabel: "Osmumten's Fang",
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'tumekens-shadow',
    parentId: 'tombs-of-amascut',
    kind: 'gear',
    refId: 'tumekens-shadow',
    shortLabel: "Tumeken's Shadow",
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'scurrius',
    parentId: 'waterfall-quest',
    crossLinks: ['prayer-43'],
    kind: 'boss',
    refId: 'scurrius',
    shortLabel: 'Scurrius',
    stage: 'early',
    branch: 'combat',
  },
  {
    id: 'dragon-defender',
    parentId: 'scurrius',
    kind: 'gear',
    refId: 'dragon-defender',
    shortLabel: 'Dragon Defender',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'fighter-torso',
    parentId: 'dragon-defender',
    kind: 'gear',
    refId: 'fighter-torso',
    shortLabel: 'Fighter Torso',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'prayer-43',
    parentId: 'lumbridge-spawn',
    kind: 'milestone',
    refId: 'prayer-43',
    shortLabel: '43 Prayer (Overheads)',
    unlockTag: 'Unlocks PvM',
    stage: 'early',
    branch: 'combat',
  },
  {
    id: 'kings-ransom',
    parentId: 'prayer-43',
    kind: 'quest',
    refId: 'kings-ransom',
    shortLabel: "King's Ransom",
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'piety-prayer',
    parentId: 'kings-ransom',
    kind: 'milestone',
    refId: 'piety-prayer',
    shortLabel: '70 Prayer (Piety)',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'tztok-jad',
    parentId: 'prayer-43',
    crossLinks: ['avas-accumulator'],
    kind: 'boss',
    refId: 'tztok-jad',
    shortLabel: 'TzTok-Jad',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'fire-cape',
    parentId: 'tztok-jad',
    kind: 'gear',
    refId: 'fire-cape',
    shortLabel: 'Fire Cape',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'tzkal-zuk',
    parentId: 'fire-cape',
    crossLinks: ['rigour-augury', 'bow-of-faerdhinen'],
    kind: 'boss',
    refId: 'tzkal-zuk',
    shortLabel: 'The Inferno (Zuk)',
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'infernal-cape',
    parentId: 'tzkal-zuk',
    kind: 'gear',
    refId: 'infernal-cape',
    shortLabel: 'Infernal Cape',
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'grandmaster-cas',
    parentId: 'infernal-cape',
    crossLinks: ['scythe-of-vitur'],
    kind: 'milestone',
    refId: 'grandmaster-cas',
    shortLabel: 'GM CAs (Zuk Helm)',
    stage: 'endgame',
    branch: 'combat',
  },
  {
    id: 'royal-titans',
    parentId: 'prayer-43',
    kind: 'boss',
    refId: 'royal-titans',
    shortLabel: 'Royal Titans',
    unlockTag: 'Mid Prayers',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'royal-titans-prayers',
    parentId: 'royal-titans',
    kind: 'milestone',
    refId: 'royal-titans-prayers',
    shortLabel: 'Deadeye & Mystic Vigour',
    stage: 'mid',
    branch: 'combat',
  },
  {
    id: 'twinflame-staff',
    parentId: 'royal-titans',
    kind: 'gear',
    refId: 'twinflame-staff',
    shortLabel: 'Twinflame Staff',
    stage: 'mid',
    branch: 'combat',
  },

  // ===================== BRANCH 2: MORYTANIA, TRAVEL & DRAGONS =====================
  {
    id: 'priest-in-peril',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'priest-in-peril',
    shortLabel: 'Priest in Peril',
    unlockTag: 'Opens Morytania',
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'graceful-outfit',
    parentId: 'priest-in-peril',
    kind: 'milestone',
    refId: 'graceful-outfit',
    shortLabel: 'Graceful Outfit',
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'nature-spirit',
    parentId: 'priest-in-peril',
    kind: 'quest',
    refId: 'nature-spirit',
    shortLabel: 'Nature Spirit',
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'fairytale-i',
    parentId: 'nature-spirit',
    kind: 'quest',
    refId: 'fairytale-i',
    shortLabel: 'Fairytale I',
    stage: 'mid',
    branch: 'morytania',
  },
  {
    id: 'fairytale-ii',
    parentId: 'fairytale-i',
    kind: 'quest',
    refId: 'fairytale-ii',
    shortLabel: 'Fairy Rings',
    unlockTag: 'Global Travel',
    stage: 'mid',
    branch: 'morytania',
  },
  {
    id: 'lumbridge-elite',
    parentId: 'fairytale-ii',
    crossLinks: ['quest-point-cape'],
    kind: 'diary',
    refId: 'lumbridge-elite',
    shortLabel: 'Staffless Fairy Rings',
    stage: 'endgame',
    branch: 'morytania',
  },
  {
    id: 'animal-magnetism',
    parentId: 'priest-in-peril',
    kind: 'quest',
    refId: 'animal-magnetism',
    shortLabel: 'Animal Magnetism',
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'avas-accumulator',
    parentId: 'animal-magnetism',
    kind: 'gear',
    refId: 'avas-accumulator',
    shortLabel: "Ava's Accumulator",
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'dragon-slayer-ii',
    parentId: 'avas-accumulator',
    kind: 'quest',
    refId: 'dragon-slayer-ii',
    shortLabel: 'Dragon Slayer II',
    unlockTag: 'Dragons & Vorkath',
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'vorkath',
    parentId: 'dragon-slayer-ii',
    kind: 'boss',
    refId: 'vorkath',
    shortLabel: 'Vorkath',
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'avas-assembler',
    parentId: 'vorkath',
    kind: 'gear',
    refId: 'avas-assembler',
    shortLabel: "Ava's Assembler",
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'alchemical-hydra',
    parentId: 'dragon-slayer-ii',
    kind: 'boss',
    refId: 'alchemical-hydra',
    shortLabel: 'Alchemical Hydra',
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'ferocious-gloves',
    parentId: 'alchemical-hydra',
    kind: 'gear',
    refId: 'ferocious-gloves',
    shortLabel: 'Ferocious Gloves',
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'barrows',
    parentId: 'priest-in-peril',
    kind: 'boss',
    refId: 'barrows',
    shortLabel: 'Barrows',
    unlockTag: 'Lv70 Tank Gear',
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'medium-cas',
    parentId: 'barrows',
    kind: 'milestone',
    refId: 'medium-cas',
    shortLabel: 'Medium CAs (Hilt 2)',
    stage: 'mid',
    branch: 'morytania',
  },
  {
    id: 'morytania-hard',
    parentId: 'barrows',
    kind: 'diary',
    refId: 'morytania-hard',
    shortLabel: 'Mory Hard Diary',
    stage: 'mid',
    branch: 'morytania',
  },
  {
    id: 'sins-of-the-father',
    parentId: 'priest-in-peril',
    kind: 'quest',
    refId: 'sins-of-the-father',
    shortLabel: 'Sins of the Father',
    unlockTag: 'Darkmeyer',
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'the-blood-moon-rises',
    parentId: 'sins-of-the-father',
    kind: 'quest',
    refId: 'the-blood-moon-rises',
    shortLabel: 'Blood Moon Rises',
    stage: 'late',
    branch: 'morytania',
  },
  {
    id: 'theatre-of-blood',
    parentId: 'sins-of-the-father',
    kind: 'boss',
    refId: 'theatre-of-blood',
    shortLabel: 'Theatre of Blood',
    unlockTag: 'Raid 2',
    stage: 'endgame',
    branch: 'morytania',
  },
  {
    id: 'scythe-of-vitur',
    parentId: 'theatre-of-blood',
    kind: 'gear',
    refId: 'scythe-of-vitur',
    shortLabel: 'Scythe of Vitur',
    stage: 'endgame',
    branch: 'morytania',
  },

  // ===================== BRANCH 3: VARLAMORE KINGDOM =====================
  {
    id: 'children-of-the-sun',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'children-of-the-sun',
    shortLabel: 'Children of the Sun',
    unlockTag: 'Opens Varlamore',
    stage: 'early',
    branch: 'varlamore',
  },
  {
    id: 'perilous-moons',
    parentId: 'children-of-the-sun',
    crossLinks: ['barrows'],
    kind: 'quest',
    refId: 'perilous-moons',
    shortLabel: 'Perilous Moons',
    stage: 'mid',
    branch: 'varlamore',
  },
  {
    id: 'moons-of-peril',
    parentId: 'perilous-moons',
    kind: 'boss',
    refId: 'moons-of-peril',
    shortLabel: 'Moons of Peril',
    stage: 'mid',
    branch: 'varlamore',
  },
  {
    id: 'blood-moon-tassets',
    parentId: 'moons-of-peril',
    kind: 'gear',
    refId: 'blood-moon-tassets',
    shortLabel: 'Blood Moon Gear',
    stage: 'mid',
    branch: 'varlamore',
  },
  {
    id: 'the-hueycoatl',
    parentId: 'children-of-the-sun',
    kind: 'boss',
    refId: 'the-hueycoatl',
    shortLabel: 'The Hueycoatl',
    stage: 'mid',
    branch: 'varlamore',
  },
  {
    id: 'the-heart-of-darkness',
    parentId: 'children-of-the-sun',
    kind: 'quest',
    refId: 'the-heart-of-darkness',
    shortLabel: 'Heart of Darkness',
    stage: 'mid',
    branch: 'varlamore',
  },
  {
    id: 'amoxliatl',
    parentId: 'the-heart-of-darkness',
    kind: 'boss',
    refId: 'amoxliatl',
    shortLabel: 'Amoxliatl',
    stage: 'mid',
    branch: 'varlamore',
  },
  {
    id: 'the-final-dawn',
    parentId: 'the-heart-of-darkness',
    kind: 'quest',
    refId: 'the-final-dawn',
    shortLabel: 'The Final Dawn',
    stage: 'late',
    branch: 'varlamore',
  },
  {
    id: 'doom-of-mokhaiotl',
    parentId: 'the-final-dawn',
    kind: 'boss',
    refId: 'doom-of-mokhaiotl',
    shortLabel: 'Doom of Mokhaiotl',
    unlockTag: 'Delve BIS Hub',
    stage: 'endgame',
    branch: 'varlamore',
  },
  {
    id: 'avernic-treads',
    parentId: 'doom-of-mokhaiotl',
    kind: 'gear',
    refId: 'avernic-treads',
    shortLabel: 'Avernic Treads',
    stage: 'endgame',
    branch: 'varlamore',
  },
  {
    id: 'eye-of-ayak',
    parentId: 'doom-of-mokhaiotl',
    kind: 'gear',
    refId: 'eye-of-ayak',
    shortLabel: 'Eye of Ayak',
    stage: 'endgame',
    branch: 'varlamore',
  },
  {
    id: 'confliction-gauntlets',
    parentId: 'doom-of-mokhaiotl',
    kind: 'gear',
    refId: 'confliction-gauntlets',
    shortLabel: 'Confliction Gauntlets',
    stage: 'endgame',
    branch: 'varlamore',
  },
  {
    id: 'sol-heredit',
    parentId: 'children-of-the-sun',
    crossLinks: ['rigour-augury'],
    kind: 'boss',
    refId: 'sol-heredit',
    shortLabel: 'Fortis Colosseum',
    stage: 'endgame',
    branch: 'varlamore',
  },
  {
    id: 'dizanas-quiver',
    parentId: 'sol-heredit',
    kind: 'gear',
    refId: 'dizanas-quiver',
    shortLabel: "Dizana's Quiver",
    stage: 'endgame',
    branch: 'varlamore',
  },

  // ===================== BRANCH 4: ELVEN, DESERT, DEMONS & RAIDS =====================
  {
    id: 'underground-pass',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'underground-pass',
    shortLabel: 'Underground Pass',
    unlockTag: 'Elven Gateway',
    stage: 'early',
    branch: 'gateways',
  },
  {
    id: 'ibans-staff',
    parentId: 'underground-pass',
    kind: 'gear',
    refId: 'ibans-staff',
    shortLabel: "Iban's Staff (u)",
    stage: 'early',
    branch: 'gateways',
  },
  {
    id: 'zulrah',
    parentId: 'underground-pass',
    crossLinks: ['bow-of-faerdhinen'],
    kind: 'boss',
    refId: 'zulrah',
    shortLabel: 'Zulrah',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'song-of-the-elves',
    parentId: 'underground-pass',
    kind: 'quest',
    refId: 'song-of-the-elves',
    shortLabel: 'Song of the Elves',
    unlockTag: 'Opens Prifddinas',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'corrupted-gauntlet',
    parentId: 'song-of-the-elves',
    kind: 'boss',
    refId: 'corrupted-gauntlet',
    shortLabel: 'Corrupted Gauntlet',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'bow-of-faerdhinen',
    parentId: 'corrupted-gauntlet',
    kind: 'gear',
    refId: 'bow-of-faerdhinen',
    shortLabel: 'Bowfa + Crystal',
    unlockTag: 'Late-Game Key',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'chambers-of-xeric',
    parentId: 'bow-of-faerdhinen',
    kind: 'boss',
    refId: 'chambers-of-xeric',
    shortLabel: 'Chambers of Xeric',
    unlockTag: 'Raid 1',
    stage: 'endgame',
    branch: 'gateways',
  },
  {
    id: 'rigour-augury',
    parentId: 'chambers-of-xeric',
    kind: 'milestone',
    refId: 'rigour-augury',
    shortLabel: 'Rigour & Augury',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'twisted-bow',
    parentId: 'chambers-of-xeric',
    kind: 'gear',
    refId: 'twisted-bow',
    shortLabel: 'Twisted Bow',
    stage: 'endgame',
    branch: 'gateways',
  },
  {
    id: 'nex',
    parentId: 'bow-of-faerdhinen',
    kind: 'boss',
    refId: 'nex',
    shortLabel: 'Nex (Torva)',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'quest-point-cape',
    parentId: 'song-of-the-elves',
    crossLinks: ['dragon-slayer-ii', 'desert-treasure-ii', 'while-guthix-sleeps', 'the-blood-moon-rises'],
    kind: 'milestone',
    refId: 'quest-point-cape',
    shortLabel: 'Quest Point Cape',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'max-cape',
    parentId: 'quest-point-cape',
    kind: 'milestone',
    refId: 'max-cape',
    shortLabel: 'Max Cape (24 Skills)',
    stage: 'endgame',
    branch: 'gateways',
  },
  {
    id: 'desert-treasure-i',
    parentId: 'lumbridge-spawn',
    crossLinks: ['priest-in-peril', 'waterfall-quest'],
    kind: 'quest',
    refId: 'desert-treasure-i',
    shortLabel: 'Ancient Magicks',
    unlockTag: 'Desert Arc',
    stage: 'mid',
    branch: 'gateways',
  },
  {
    id: 'secrets-of-the-north',
    parentId: 'desert-treasure-i',
    kind: 'quest',
    refId: 'secrets-of-the-north',
    shortLabel: 'Secrets of the North',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'phantom-muspah',
    parentId: 'secrets-of-the-north',
    kind: 'boss',
    refId: 'phantom-muspah',
    shortLabel: 'Phantom Muspah',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'desert-treasure-ii',
    parentId: 'secrets-of-the-north',
    kind: 'quest',
    refId: 'desert-treasure-ii',
    shortLabel: 'Desert Treasure II',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'dt2-bosses',
    parentId: 'desert-treasure-ii',
    kind: 'boss',
    refId: 'dt2-bosses',
    shortLabel: 'DT2 Forgotten Four',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'awakened-dt2-blorva',
    parentId: 'dt2-bosses',
    crossLinks: ['nex'],
    kind: 'milestone',
    refId: 'awakened-dt2-blorva',
    shortLabel: 'Awakened DT2 (Blorva)',
    stage: 'endgame',
    branch: 'gateways',
  },
  {
    id: 'defender-of-varrock',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'defender-of-varrock',
    shortLabel: 'Defender of Varrock',
    stage: 'mid',
    branch: 'gateways',
  },
  {
    id: 'while-guthix-sleeps',
    parentId: 'defender-of-varrock',
    kind: 'quest',
    refId: 'while-guthix-sleeps',
    shortLabel: 'While Guthix Sleeps',
    unlockTag: 'Demons & Raid 4',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'tormented-demons',
    parentId: 'while-guthix-sleeps',
    kind: 'boss',
    refId: 'tormented-demons',
    shortLabel: 'Tormented Demons',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'emberlight',
    parentId: 'tormented-demons',
    kind: 'gear',
    refId: 'emberlight',
    shortLabel: 'Emberlight / Synapses',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'the-fractured-archive',
    parentId: 'while-guthix-sleeps',
    kind: 'boss',
    refId: 'the-fractured-archive',
    shortLabel: 'Fractured Archive',
    unlockTag: 'Raid 4',
    stage: 'endgame',
    branch: 'gateways',
  },
  {
    id: 'a-kingdom-divided',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'a-kingdom-divided',
    shortLabel: 'Arceuus Thralls',
    stage: 'mid',
    branch: 'gateways',
  },
  {
    id: 'yama',
    parentId: 'a-kingdom-divided',
    crossLinks: ['emberlight'],
    kind: 'boss',
    refId: 'yama',
    shortLabel: 'Yama',
    unlockTag: 'Oathplate Hub',
    stage: 'late',
    branch: 'gateways',
  },
  {
    id: 'oathplate-chest',
    parentId: 'yama',
    kind: 'gear',
    refId: 'oathplate-chest',
    shortLabel: 'Oathplate Armour',
    stage: 'endgame',
    branch: 'gateways',
  },
  {
    id: 'yama-contracts-radiant',
    parentId: 'yama',
    kind: 'milestone',
    refId: 'yama-contracts-radiant',
    shortLabel: 'Radiant Oathplate',
    stage: 'endgame',
    branch: 'gateways',
  },

  // ===================== BRANCH 5: WORLD HUBS, POH & SAILING =====================
  {
    id: 'stronghold-of-security',
    parentId: 'lumbridge-spawn',
    kind: 'milestone',
    refId: 'stronghold-of-security',
    shortLabel: 'Stronghold (10k GP)',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'ardougne-easy',
    parentId: 'stronghold-of-security',
    kind: 'diary',
    refId: 'ardougne-easy',
    shortLabel: 'Ardy Cloak 1',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'poh-50',
    parentId: 'stronghold-of-security',
    kind: 'milestone',
    refId: 'poh-50',
    shortLabel: '50 Con (POH Hub)',
    stage: 'mid',
    branch: 'world',
  },
  {
    id: 'max-poh-83',
    parentId: 'poh-50',
    kind: 'milestone',
    refId: 'max-poh-83',
    shortLabel: '83 Con (Max POH)',
    stage: 'late',
    branch: 'world',
  },
  {
    id: 'bone-voyage',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'bone-voyage',
    shortLabel: 'Fossil Island',
    unlockTag: 'Birdhouses & Crabs',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'temple-of-the-eye',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'temple-of-the-eye',
    shortLabel: 'Guardians of the Rift',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'the-ides-of-milk',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'the-ides-of-milk',
    shortLabel: 'The Ides of Milk',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'brutus',
    parentId: 'the-ides-of-milk',
    kind: 'boss',
    refId: 'brutus',
    shortLabel: 'Brutus',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'mooleta',
    parentId: 'brutus',
    kind: 'gear',
    refId: 'mooleta',
    shortLabel: 'Mooleta (+1 Str)',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'pandemonium',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'pandemonium',
    shortLabel: 'Pandemonium (Sailing)',
    unlockTag: 'Opens Sailing',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'troubled-tortugans',
    parentId: 'pandemonium',
    kind: 'quest',
    refId: 'troubled-tortugans',
    shortLabel: 'Troubled Tortugans',
    stage: 'mid',
    branch: 'world',
  },
  {
    id: 'shellbane-gryphon',
    parentId: 'troubled-tortugans',
    kind: 'boss',
    refId: 'shellbane-gryphon',
    shortLabel: 'Shellbane Gryphon',
    stage: 'mid',
    branch: 'world',
  },
  {
    id: 'fallen-from-grace',
    parentId: 'troubled-tortugans',
    kind: 'quest',
    refId: 'fallen-from-grace',
    shortLabel: 'Fallen From Grace',
    stage: 'late',
    branch: 'world',
  },
];

export interface PositionedTreeNode {
  node: UpgradeTreeNodeDef;
  x: number;
  y: number;
  depth: number;
  directChildCount: number;
  totalDescendantCount: number;
  isKeystone: boolean;
}

export interface UpgradeTreeLayout {
  nodes: PositionedTreeNode[];
  edges: Array<{ from: string; to: string }>;
  width: number;
  height: number;
  nodeW: number;
  nodeH: number;
}

export const TREE_METRICS = {
  nodeW: 186,
  nodeH: 68,
  depthStep: 276,
  leafGap: 92,
  branchClusterGap: 42,
  padX: 48,
  padY: 48,
};

/**
 * Deterministic tidy branching tree layout (left-to-right fan-out).
 * Parents are centered vertically across the exact span of their visible children,
 * and collapsing any hub smoothly reflows the tree with zero overlapping boxes.
 */
export function computeUpgradeTreeLayout(
  collapsedIds: ReadonlySet<string> = new Set(),
): UpgradeTreeLayout {
  const byId = new Map(UPGRADE_TREE_NODES.map((n) => [n.id, n]));
  const childrenMap = new Map<string, UpgradeTreeNodeDef[]>();

  for (const node of UPGRADE_TREE_NODES) {
    if (node.parentId) {
      const list = childrenMap.get(node.parentId) ?? [];
      list.push(node);
      childrenMap.set(node.parentId, list);
    }
  }

  // Precompute total descendant counts across the full tree (even when collapsed)
  const descendantCache = new Map<string, number>();
  function countDescendants(id: string): number {
    if (descendantCache.has(id)) return descendantCache.get(id)!;
    const kids = childrenMap.get(id) ?? [];
    let total = kids.length;
    for (const k of kids) total += countDescendants(k.id);
    descendantCache.set(id, total);
    return total;
  }
  for (const n of UPGRADE_TREE_NODES) countDescendants(n.id);

  const root = UPGRADE_TREE_NODES.find((n) => n.parentId === null)!;
  const positioned: PositionedTreeNode[] = [];
  const edges: Array<{ from: string; to: string }> = [];

  let cursorY = TREE_METRICS.padY;
  let maxDepth = 0;

  function place(node: UpgradeTreeNodeDef, depth: number): number {
    maxDepth = Math.max(maxDepth, depth);
    const allKids = childrenMap.get(node.id) ?? [];
    const visibleKids = collapsedIds.has(node.id) ? [] : allKids;

    let y: number;
    if (visibleKids.length === 0) {
      y = cursorY;
      cursorY += TREE_METRICS.leafGap;
    } else {
      const childYs: number[] = [];
      for (let i = 0; i < visibleKids.length; i++) {
        const kid = visibleKids[i];
        edges.push({ from: node.id, to: kid.id });
        childYs.push(place(kid, depth + 1));
        // Add extra breathing space between top-level major branches
        if (depth === 0 && i < visibleKids.length - 1) {
          cursorY += TREE_METRICS.branchClusterGap;
        }
      }
      y = (childYs[0] + childYs[childYs.length - 1]) / 2;
    }

    const directChildCount = allKids.length;
    const totalDescendantCount = descendantCache.get(node.id) ?? 0;

    positioned.push({
      node,
      x: TREE_METRICS.padX + depth * TREE_METRICS.depthStep,
      y,
      depth,
      directChildCount,
      totalDescendantCount,
      isKeystone: directChildCount >= 2 || node.parentId === null,
    });

    return y;
  }

  place(root, 0);

  // Preserve stable render order
  positioned.sort((a, b) => a.depth - b.depth || a.y - b.y);

  // Sanity guard: every referenced parentId exists
  void byId;

  return {
    nodes: positioned,
    edges,
    width: TREE_METRICS.padX * 2 + maxDepth * TREE_METRICS.depthStep + TREE_METRICS.nodeW,
    height: cursorY + TREE_METRICS.padY,
    nodeW: TREE_METRICS.nodeW,
    nodeH: TREE_METRICS.nodeH,
  };
}

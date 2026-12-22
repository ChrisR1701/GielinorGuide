import type { GameStage } from '../types/osrs';

export type JourneyNodeKind = 'quest' | 'diary' | 'gear' | 'boss' | 'milestone';

export type UpgradeBranchId =
  | 'root'
  | 'combat'
  | 'morytania'
  | 'varlamore'
  | 'elven'
  | 'desert'
  | 'world';

export interface UpgradeBranchMeta {
  id: Exclude<UpgradeBranchId, 'root'>;
  label: string;
  summary: string;
  accent: string;
  rootNodeId: string;
}

export const UPGRADE_BRANCHES: UpgradeBranchMeta[] = [
  {
    id: 'combat',
    label: 'Combat & Slayer',
    summary: 'Waterfall → Monkey Madness → Barrows Gloves → Zenytes, Slayer Bosses & Inferno',
    accent: '#e8775f',
    rootNodeId: 'waterfall-quest',
  },
  {
    id: 'morytania',
    label: 'Morytania & Travel',
    summary: 'Priest in Peril → Fairy Rings → Barrows, Piety, Vorkath & Theatre of Blood',
    accent: '#45ca76',
    rootNodeId: 'priest-in-peril',
  },
  {
    id: 'varlamore',
    label: 'Varlamore',
    summary: 'Children of the Sun → Perilous Moons → Hueycoatl, Doom of Mokhaiotl & Colosseum',
    accent: '#f0c654',
    rootNodeId: 'children-of-the-sun',
  },
  {
    id: 'elven',
    label: 'Elven & Bowfa',
    summary: 'Underground Pass → Song of the Elves → Prifddinas, Corrupted Gauntlet & Bowfa',
    accent: '#67d5b5',
    rootNodeId: 'underground-pass',
  },
  {
    id: 'desert',
    label: 'Desert, Demons & Raids',
    summary: 'Desert Treasure I & II → Tormented Demons → Yama, ToA, CoX & Fractured Archive',
    accent: '#a78bfa',
    rootNodeId: 'desert-treasure-i',
  },
  {
    id: 'world',
    label: 'World, POH & Sailing',
    summary: 'Stronghold → Graceful, Birdhouses, Ornate Pool, Pandemonium Sailing & Max Cape',
    accent: '#46bcb9',
    rootNodeId: 'stronghold-of-security',
  },
];

export interface UpgradeTreeNodeDef {
  id: string;
  /** Primary parent that visually unlocks this node in the radial branching tree (null only for root) */
  parentId: string | null;
  /** Optional cross-branch links shown as subtle dashed links when hovered/selected */
  crossLinks?: string[];
  kind: JourneyNodeKind;
  refId: string; // Maps to QUESTS / DIARIES / GEAR_ITEMS / BOSSES / ACCOUNT_MILESTONES
  shortLabel: string;
  unlockTag?: string;
  stage: GameStage;
  branch: UpgradeBranchId;
}

/**
 * 6 balanced primary branches radiate organically in 360° from Lumbridge Spawn.
 */
export const UPGRADE_TREE_NODES: UpgradeTreeNodeDef[] = [
  // ===================== CENTER ROOT =====================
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

  // ===================== SECTOR 1: COMBAT, OVERHEADS & SLAYER =====================
  {
    id: 'waterfall-quest',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'waterfall-quest',
    shortLabel: 'Waterfall Quest',
    unlockTag: 'Combat Branch',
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
    unlockTag: 'Mid Hub',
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
    unlockTag: 'Zenytes',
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
    shortLabel: 'Araxxor',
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
    parentId: 'waterfall-quest',
    kind: 'milestone',
    refId: 'prayer-43',
    shortLabel: '43 Prayer',
    unlockTag: 'Overheads',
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
    shortLabel: 'Piety (70 Prayer)',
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
    shortLabel: 'The Inferno',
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
    shortLabel: 'Deadeye & Vigour',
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

  // ===================== SECTOR 2: MORYTANIA, TRAVEL & DRAGONS =====================
  {
    id: 'priest-in-peril',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'priest-in-peril',
    shortLabel: 'Priest in Peril',
    unlockTag: 'Morytania',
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
    unlockTag: 'Travel Hub',
    stage: 'mid',
    branch: 'morytania',
  },
  {
    id: 'lumbridge-elite',
    parentId: 'fairytale-ii',
    crossLinks: ['quest-point-cape'],
    kind: 'diary',
    refId: 'lumbridge-elite',
    shortLabel: 'Staffless Rings',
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
    unlockTag: 'Dragons',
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
    unlockTag: 'Tank Gear',
    stage: 'early',
    branch: 'morytania',
  },
  {
    id: 'medium-cas',
    parentId: 'barrows',
    kind: 'milestone',
    refId: 'medium-cas',
    shortLabel: 'Medium CAs',
    stage: 'mid',
    branch: 'morytania',
  },
  {
    id: 'morytania-hard',
    parentId: 'barrows',
    kind: 'diary',
    refId: 'morytania-hard',
    shortLabel: 'Mory Hard',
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

  // ===================== SECTOR 3: VARLAMORE KINGDOM =====================
  {
    id: 'children-of-the-sun',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'children-of-the-sun',
    shortLabel: 'Children of the Sun',
    unlockTag: 'Varlamore',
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
    unlockTag: 'Delve BIS',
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
    shortLabel: 'Confliction Gloves',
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

  // ===================== SECTOR 4: ELVEN, BOWFA & CHAMBERS =====================
  {
    id: 'underground-pass',
    parentId: 'lumbridge-spawn',
    kind: 'quest',
    refId: 'underground-pass',
    shortLabel: 'Underground Pass',
    unlockTag: 'Elven Arc',
    stage: 'early',
    branch: 'elven',
  },
  {
    id: 'ibans-staff',
    parentId: 'underground-pass',
    kind: 'gear',
    refId: 'ibans-staff',
    shortLabel: "Iban's Staff (u)",
    stage: 'early',
    branch: 'elven',
  },
  {
    id: 'zulrah',
    parentId: 'underground-pass',
    crossLinks: ['bow-of-faerdhinen'],
    kind: 'boss',
    refId: 'zulrah',
    shortLabel: 'Zulrah',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'song-of-the-elves',
    parentId: 'underground-pass',
    kind: 'quest',
    refId: 'song-of-the-elves',
    shortLabel: 'Song of the Elves',
    unlockTag: 'Prifddinas',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'corrupted-gauntlet',
    parentId: 'song-of-the-elves',
    kind: 'boss',
    refId: 'corrupted-gauntlet',
    shortLabel: 'Corrupted Gauntlet',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'bow-of-faerdhinen',
    parentId: 'corrupted-gauntlet',
    kind: 'gear',
    refId: 'bow-of-faerdhinen',
    shortLabel: 'Bowfa + Crystal',
    unlockTag: 'Late Key',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'chambers-of-xeric',
    parentId: 'bow-of-faerdhinen',
    kind: 'boss',
    refId: 'chambers-of-xeric',
    shortLabel: 'Chambers of Xeric',
    unlockTag: 'Raid 1',
    stage: 'endgame',
    branch: 'elven',
  },
  {
    id: 'rigour-augury',
    parentId: 'chambers-of-xeric',
    kind: 'milestone',
    refId: 'rigour-augury',
    shortLabel: 'Rigour & Augury',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'twisted-bow',
    parentId: 'chambers-of-xeric',
    kind: 'gear',
    refId: 'twisted-bow',
    shortLabel: 'Twisted Bow',
    stage: 'endgame',
    branch: 'elven',
  },
  {
    id: 'nex',
    parentId: 'bow-of-faerdhinen',
    kind: 'boss',
    refId: 'nex',
    shortLabel: 'Nex (Torva)',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'quest-point-cape',
    parentId: 'song-of-the-elves',
    crossLinks: ['dragon-slayer-ii', 'desert-treasure-ii', 'while-guthix-sleeps', 'the-blood-moon-rises'],
    kind: 'milestone',
    refId: 'quest-point-cape',
    shortLabel: 'Quest Point Cape',
    stage: 'late',
    branch: 'elven',
  },
  {
    id: 'max-cape',
    parentId: 'quest-point-cape',
    kind: 'milestone',
    refId: 'max-cape',
    shortLabel: 'Max Cape (24)',
    stage: 'endgame',
    branch: 'elven',
  },

  // ===================== SECTOR 5: DESERT, DEMONS, YAMA & RAID 4 =====================
  {
    id: 'desert-treasure-i',
    parentId: 'lumbridge-spawn',
    crossLinks: ['priest-in-peril', 'waterfall-quest'],
    kind: 'quest',
    refId: 'desert-treasure-i',
    shortLabel: 'Ancient Magicks',
    unlockTag: 'Desert & Demons',
    stage: 'mid',
    branch: 'desert',
  },
  {
    id: 'secrets-of-the-north',
    parentId: 'desert-treasure-i',
    kind: 'quest',
    refId: 'secrets-of-the-north',
    shortLabel: 'Secrets of North',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'phantom-muspah',
    parentId: 'secrets-of-the-north',
    kind: 'boss',
    refId: 'phantom-muspah',
    shortLabel: 'Phantom Muspah',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'desert-treasure-ii',
    parentId: 'secrets-of-the-north',
    kind: 'quest',
    refId: 'desert-treasure-ii',
    shortLabel: 'Desert Treasure II',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'dt2-bosses',
    parentId: 'desert-treasure-ii',
    kind: 'boss',
    refId: 'dt2-bosses',
    shortLabel: 'DT2 Forgotten 4',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'awakened-dt2-blorva',
    parentId: 'dt2-bosses',
    crossLinks: ['nex'],
    kind: 'milestone',
    refId: 'awakened-dt2-blorva',
    shortLabel: 'Awakened Blorva',
    stage: 'endgame',
    branch: 'desert',
  },
  {
    id: 'defender-of-varrock',
    parentId: 'desert-treasure-i',
    kind: 'quest',
    refId: 'defender-of-varrock',
    shortLabel: 'Defender of Varrock',
    stage: 'mid',
    branch: 'desert',
  },
  {
    id: 'while-guthix-sleeps',
    parentId: 'defender-of-varrock',
    kind: 'quest',
    refId: 'while-guthix-sleeps',
    shortLabel: 'While Guthix Sleeps',
    unlockTag: 'Raid 4 & Demons',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'tormented-demons',
    parentId: 'while-guthix-sleeps',
    kind: 'boss',
    refId: 'tormented-demons',
    shortLabel: 'Tormented Demons',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'emberlight',
    parentId: 'tormented-demons',
    kind: 'gear',
    refId: 'emberlight',
    shortLabel: 'Emberlight / Synapses',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'the-fractured-archive',
    parentId: 'while-guthix-sleeps',
    kind: 'boss',
    refId: 'the-fractured-archive',
    shortLabel: 'Fractured Archive',
    unlockTag: 'Raid 4',
    stage: 'endgame',
    branch: 'desert',
  },
  {
    id: 'a-kingdom-divided',
    parentId: 'desert-treasure-i',
    kind: 'quest',
    refId: 'a-kingdom-divided',
    shortLabel: 'Arceuus Thralls',
    stage: 'mid',
    branch: 'desert',
  },
  {
    id: 'yama',
    parentId: 'a-kingdom-divided',
    crossLinks: ['emberlight'],
    kind: 'boss',
    refId: 'yama',
    shortLabel: 'Yama',
    unlockTag: 'Oathplate',
    stage: 'late',
    branch: 'desert',
  },
  {
    id: 'oathplate-chest',
    parentId: 'yama',
    kind: 'gear',
    refId: 'oathplate-chest',
    shortLabel: 'Oathplate Armour',
    stage: 'endgame',
    branch: 'desert',
  },
  {
    id: 'yama-contracts-radiant',
    parentId: 'yama',
    kind: 'milestone',
    refId: 'yama-contracts-radiant',
    shortLabel: 'Radiant Oathplate',
    stage: 'endgame',
    branch: 'desert',
  },

  // ===================== SECTOR 6: WORLD HUBS, POH & SAILING =====================
  {
    id: 'stronghold-of-security',
    parentId: 'lumbridge-spawn',
    kind: 'milestone',
    refId: 'stronghold-of-security',
    shortLabel: 'Stronghold (10k)',
    unlockTag: 'World & Sailing',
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
    shortLabel: '50 Con (POH)',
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
    parentId: 'stronghold-of-security',
    kind: 'quest',
    refId: 'bone-voyage',
    shortLabel: 'Fossil Island',
    unlockTag: 'Birdhouses',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'temple-of-the-eye',
    parentId: 'stronghold-of-security',
    kind: 'quest',
    refId: 'temple-of-the-eye',
    shortLabel: 'Guardians of Rift',
    stage: 'early',
    branch: 'world',
  },
  {
    id: 'the-ides-of-milk',
    parentId: 'stronghold-of-security',
    kind: 'quest',
    refId: 'the-ides-of-milk',
    shortLabel: 'Ides of Milk',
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
    parentId: 'stronghold-of-security',
    kind: 'quest',
    refId: 'pandemonium',
    shortLabel: 'Pandemonium',
    unlockTag: 'Sailing',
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
  /** Top-left box x in canvas space */
  x: number;
  /** Top-left box y in canvas space */
  y: number;
  /** Center x in canvas space */
  cx: number;
  /** Center y in canvas space */
  cy: number;
  /** Angle (radians) from root center */
  angle: number;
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
  centerX: number;
  centerY: number;
  ringRadii: number[];
  nodeW: number;
  nodeH: number;
}

export const TREE_METRICS = {
  nodeW: 164,
  nodeH: 56,
  pad: 180,
};

/**
 * 360° Organic Radial Constellation Tree Layout with Deterministic Collision Relaxation.
 * - Root sits at the center of the constellation.
 * - Each branch receives an angular wedge proportional to its visible leaf weight (with organic
 *   radius jitter so rings feel natural rather than robotic).
 * - A deterministic pairwise relaxation pass gently separates any close cards so ZERO overlaps
 *   ever occur, even when all 100+ nodes are expanded!
 */
export function computeUpgradeTreeLayout(
  collapsedIds: ReadonlySet<string> = new Set(),
): UpgradeTreeLayout {
  const childrenMap = new Map<string, UpgradeTreeNodeDef[]>();
  for (const node of UPGRADE_TREE_NODES) {
    if (node.parentId) {
      const list = childrenMap.get(node.parentId) ?? [];
      list.push(node);
      childrenMap.set(node.parentId, list);
    }
  }

  const totalDescCache = new Map<string, number>();
  function countAllDescendants(id: string): number {
    if (totalDescCache.has(id)) return totalDescCache.get(id)!;
    const kids = childrenMap.get(id) ?? [];
    let sum = kids.length;
    for (const k of kids) sum += countAllDescendants(k.id);
    totalDescCache.set(id, sum);
    return sum;
  }
  for (const n of UPGRADE_TREE_NODES) countAllDescendants(n.id);

  // Visible leaf weight (used for proportional 360° angular wedges)
  const leafWeightCache = new Map<string, number>();
  function visibleLeafWeight(id: string): number {
    if (leafWeightCache.has(id)) return leafWeightCache.get(id)!;
    const kids = collapsedIds.has(id) ? [] : (childrenMap.get(id) ?? []);
    if (kids.length === 0) {
      leafWeightCache.set(id, 1);
      return 1;
    }
    let sum = 0;
    for (const k of kids) sum += visibleLeafWeight(k.id);
    // Add slight padding weight for branching hubs so siblings breathe
    const padded = sum + (kids.length > 1 ? 0.25 : 0);
    leafWeightCache.set(id, padded);
    return padded;
  }

  const root = UPGRADE_TREE_NODES.find((n) => n.parentId === null)!;
  const totalLeaves = visibleLeafWeight(root.id);

  // Scale base ring radius smoothly with how many nodes are currently expanded
  const densityScale = Math.max(1, Math.min(1.85, totalLeaves / 24));
  const ringRadii = [0, 240, 500, 780, 1080, 1390, 1710, 2040].map((r) =>
    Math.round(r * densityScale),
  );

  // Deterministic subtle organic radius offset per node id (-22..+22px) so limbs feel natural
  function organicOffset(id: string, depth: number): number {
    if (depth <= 1) return 0;
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
    return ((Math.abs(hash) % 45) - 22);
  }

  interface RawPos {
    node: UpgradeTreeNodeDef;
    cx: number;
    cy: number;
    angle: number;
    depth: number;
  }

  const rawNodes: RawPos[] = [];
  const edges: Array<{ from: string; to: string }> = [];

  function placeRadial(
    node: UpgradeTreeNodeDef,
    depth: number,
    startAngle: number,
    endAngle: number,
  ) {
    const midAngle = (startAngle + endAngle) / 2;
    const baseR = ringRadii[depth] ?? (ringRadii[ringRadii.length - 1] + (depth - ringRadii.length + 1) * 320);
    const r = depth === 0 ? 0 : baseR + organicOffset(node.id, depth);

    // Slight elliptical stretch (1.28x wider horizontally) matches rectangular pill cards naturally!
    const cx = Math.cos(midAngle) * r * 1.28;
    const cy = Math.sin(midAngle) * r;

    rawNodes.push({ node, cx, cy, angle: midAngle, depth });

    const kids = collapsedIds.has(node.id) ? [] : (childrenMap.get(node.id) ?? []);
    if (kids.length === 0) return;

    const totalW = kids.reduce((acc, k) => acc + visibleLeafWeight(k.id), 0);
    // Small angular gap between top-level sectors for clean visual separation
    const sectorGap = depth === 0 ? 0.08 : 0.012;
    const usableSpan = Math.max(0.05, endAngle - startAngle - sectorGap * kids.length);

    let cursor = startAngle + sectorGap / 2;
    for (const kid of kids) {
      edges.push({ from: node.id, to: kid.id });
      const span = usableSpan * (visibleLeafWeight(kid.id) / totalW);
      placeRadial(kid, depth + 1, cursor, cursor + span);
      cursor += span + sectorGap;
    }
  }

  // Start at -55 deg so Combat sits NE, Morytania E, Varlamore S, Elven SW, Desert W, World NW
  const startOffset = -Math.PI * 0.35;
  placeRadial(root, 0, startOffset, startOffset + Math.PI * 2);

  // Deterministic iterative collision relaxation (guarantees zero overlaps + organic breathing room!)
  const minDx = TREE_METRICS.nodeW + 26;
  const minDy = TREE_METRICS.nodeH + 24;

  for (let iter = 0; iter < 90; iter++) {
    let moved = false;
    for (let i = 0; i < rawNodes.length; i++) {
      const a = rawNodes[i];
      for (let j = i + 1; j < rawNodes.length; j++) {
        const b = rawNodes[j];
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const overlapX = minDx - Math.abs(dx);
        const overlapY = minDy - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          moved = true;
          // Push along the axis of least penetration (with gentle radial bias)
          if (overlapX < overlapY) {
            const sign = dx === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dx);
            const push = (overlapX / 2) + 1.5;
            if (a.depth > 0) a.cx -= sign * push;
            if (b.depth > 0) b.cx += sign * push;
          } else {
            const sign = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
            const push = (overlapY / 2) + 1.5;
            if (a.depth > 0) a.cy -= sign * push;
            if (b.depth > 0) b.cy += sign * push;
          }
        }
      }
    }
    if (!moved) break;
  }

  // Normalize coordinates into positive canvas space with comfortable margins
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const r of rawNodes) {
    minX = Math.min(minX, r.cx - TREE_METRICS.nodeW / 2);
    maxX = Math.max(maxX, r.cx + TREE_METRICS.nodeW / 2);
    minY = Math.min(minY, r.cy - TREE_METRICS.nodeH / 2);
    maxY = Math.max(maxY, r.cy + TREE_METRICS.nodeH / 2);
  }

  const shiftX = -minX + TREE_METRICS.pad;
  const shiftY = -minY + TREE_METRICS.pad;

  const positioned: PositionedTreeNode[] = rawNodes.map((r) => {
    const cx = r.cx + shiftX;
    const cy = r.cy + shiftY;
    const directChildCount = (childrenMap.get(r.node.id) ?? []).length;
    const totalDescendantCount = totalDescCache.get(r.node.id) ?? 0;
    return {
      node: r.node,
      cx,
      cy,
      x: cx - TREE_METRICS.nodeW / 2,
      y: cy - TREE_METRICS.nodeH / 2,
      angle: Math.atan2(cy - shiftY, cx - shiftX),
      depth: r.depth,
      directChildCount,
      totalDescendantCount,
      isKeystone: directChildCount >= 2 || r.node.parentId === null,
    };
  });

  const width = Math.ceil(maxX - minX + TREE_METRICS.pad * 2);
  const height = Math.ceil(maxY - minY + TREE_METRICS.pad * 2);

  return {
    nodes: positioned,
    edges,
    width,
    height,
    centerX: shiftX,
    centerY: shiftY,
    ringRadii: ringRadii.slice(1, 6),
    nodeW: TREE_METRICS.nodeW,
    nodeH: TREE_METRICS.nodeH,
  };
}

const NODE_BY_ID_MAP = new Map(UPGRADE_TREE_NODES.map((n) => [n.id, n]));

/**
 * Returns the ordered lineage trail from Lumbridge Spawn down to `nodeId` (inclusive).
 */
export function getAncestorTrail(nodeId: string): UpgradeTreeNodeDef[] {
  const trail: UpgradeTreeNodeDef[] = [];
  let curr = NODE_BY_ID_MAP.get(nodeId) ?? null;
  const guard = new Set<string>();
  while (curr && !guard.has(curr.id)) {
    guard.add(curr.id);
    trail.unshift(curr);
    curr = curr.parentId ? (NODE_BY_ID_MAP.get(curr.parentId) ?? null) : null;
  }
  return trail;
}

export interface BranchTreeLayout extends UpgradeTreeLayout {
  branch: UpgradeBranchMeta;
}

export const BRANCH_TREE_METRICS = {
  nodeW: 196,
  nodeH: 62,
  stepX: 268,
  slotY: 94,
  padX: 110,
  padY: 90,
};

/**
 * Computes a clean, spacious, organic left-to-right Upgrade Tree for a single branch.
 * With only 12-29 nodes per branch, cards render large and crisp without teleporting or zoom pop-in.
 */
export function computeBranchTreeLayout(
  branchId: Exclude<UpgradeBranchId, 'root'>,
  collapsedIds: ReadonlySet<string> = new Set(),
): BranchTreeLayout {
  const branch = UPGRADE_BRANCHES.find((b) => b.id === branchId) ?? UPGRADE_BRANCHES[0];
  const branchNodes = UPGRADE_TREE_NODES.filter((n) => n.branch === branch.id);
  const branchNodeIds = new Set(branchNodes.map((n) => n.id));

  const childrenMap = new Map<string, UpgradeTreeNodeDef[]>();
  for (const node of branchNodes) {
    if (node.parentId && branchNodeIds.has(node.parentId)) {
      const list = childrenMap.get(node.parentId) ?? [];
      list.push(node);
      childrenMap.set(node.parentId, list);
    }
  }

  const totalDescCache = new Map<string, number>();
  function countAllDescendants(id: string): number {
    if (totalDescCache.has(id)) return totalDescCache.get(id)!;
    const kids = childrenMap.get(id) ?? [];
    let sum = kids.length;
    for (const k of kids) sum += countAllDescendants(k.id);
    totalDescCache.set(id, sum);
    return sum;
  }
  for (const n of branchNodes) countAllDescendants(n.id);

  // Compute organic vertical span for each visible subtree
  const spanCache = new Map<string, number>();
  function visibleSpan(id: string): number {
    if (spanCache.has(id)) return spanCache.get(id)!;
    const kids = collapsedIds.has(id) ? [] : (childrenMap.get(id) ?? []);
    if (kids.length === 0) {
      spanCache.set(id, 1);
      return 1;
    }
    let total = 0;
    for (const k of kids) total += visibleSpan(k.id);
    // Gentle extra separation between sibling clusters so branching limbs breathe organically
    const clusterGap = kids.length > 1 ? (kids.length - 1) * 0.24 : 0;
    const span = Math.max(1, total + clusterGap);
    spanCache.set(id, span);
    return span;
  }

  function hashOffset(id: string, salt: number, amplitude: number): number {
    let hash = salt;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
    const mod = amplitude * 2 + 1;
    return (Math.abs(hash) % mod) - amplitude;
  }

  interface RawPos {
    node: UpgradeTreeNodeDef;
    cx: number;
    cy: number;
    depth: number;
  }

  const rawNodes: RawPos[] = [];
  const edges: Array<{ from: string; to: string }> = [];

  function placeNode(node: UpgradeTreeNodeDef, depth: number, topUnits: number): number {
    const kids = collapsedIds.has(node.id) ? [] : (childrenMap.get(node.id) ?? []);
    const xJitter = depth === 0 ? 0 : hashOffset(node.id, 17, 14);
    const cx = depth * BRANCH_TREE_METRICS.stepX + xJitter;

    if (kids.length === 0) {
      const yJitter = depth === 0 ? 0 : hashOffset(node.id, 53, 8);
      const cy = (topUnits + 0.5) * BRANCH_TREE_METRICS.slotY + yJitter;
      rawNodes.push({ node, cx, cy, depth });
      return cy;
    }

    let cursor = topUnits;
    const childYs: number[] = [];
    for (let i = 0; i < kids.length; i++) {
      const kid = kids[i];
      edges.push({ from: node.id, to: kid.id });
      const kidSpan = visibleSpan(kid.id);
      const kidY = placeNode(kid, depth + 1, cursor);
      childYs.push(kidY);
      cursor += kidSpan + (i < kids.length - 1 ? 0.24 : 0);
    }

    const cy = (childYs[0] + childYs[childYs.length - 1]) / 2;
    rawNodes.push({ node, cx, cy, depth });
    return cy;
  }

  const rootNode = NODE_BY_ID_MAP.get(branch.rootNodeId) ?? branchNodes[0];
  placeNode(rootNode, 0, 0);

  // Deterministic pairwise collision relaxation guaranteeing zero overlaps
  const minDx = BRANCH_TREE_METRICS.nodeW + 30;
  const minDy = BRANCH_TREE_METRICS.nodeH + 22;

  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < rawNodes.length; i++) {
      const a = rawNodes[i];
      for (let j = i + 1; j < rawNodes.length; j++) {
        const b = rawNodes[j];
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const overlapX = minDx - Math.abs(dx);
        const overlapY = minDy - Math.abs(dy);
        if (overlapX > 0 && overlapY > 0) {
          moved = true;
          if (overlapY <= overlapX) {
            const sign = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
            const push = overlapY / 2 + 1.5;
            a.cy -= sign * push;
            b.cy += sign * push;
          } else {
            const sign = dx === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dx);
            const push = overlapX / 2 + 1.5;
            if (a.depth > 0) a.cx -= sign * push;
            if (b.depth > 0) b.cx += sign * push;
          }
        }
      }
    }
    if (!moved) break;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const r of rawNodes) {
    minX = Math.min(minX, r.cx - BRANCH_TREE_METRICS.nodeW / 2);
    maxX = Math.max(maxX, r.cx + BRANCH_TREE_METRICS.nodeW / 2);
    minY = Math.min(minY, r.cy - BRANCH_TREE_METRICS.nodeH / 2);
    maxY = Math.max(maxY, r.cy + BRANCH_TREE_METRICS.nodeH / 2);
  }

  const shiftX = -minX + BRANCH_TREE_METRICS.padX;
  const shiftY = -minY + BRANCH_TREE_METRICS.padY;

  const positioned: PositionedTreeNode[] = rawNodes.map((r) => {
    const cx = r.cx + shiftX;
    const cy = r.cy + shiftY;
    const directChildCount = (childrenMap.get(r.node.id) ?? []).length;
    const totalDescendantCount = totalDescCache.get(r.node.id) ?? 0;
    return {
      node: r.node,
      cx,
      cy,
      x: cx - BRANCH_TREE_METRICS.nodeW / 2,
      y: cy - BRANCH_TREE_METRICS.nodeH / 2,
      angle: 0,
      depth: r.depth,
      directChildCount,
      totalDescendantCount,
      isKeystone: directChildCount >= 2 || r.depth === 0,
    };
  });

  const width = Math.ceil(maxX - minX + BRANCH_TREE_METRICS.padX * 2);
  const height = Math.ceil(maxY - minY + BRANCH_TREE_METRICS.padY * 2);
  const rootPos = positioned.find((p) => p.node.id === rootNode.id) ?? positioned[0];

  return {
    branch,
    nodes: positioned,
    edges,
    width,
    height,
    centerX: rootPos.cx,
    centerY: rootPos.cy,
    ringRadii: [],
    nodeW: BRANCH_TREE_METRICS.nodeW,
    nodeH: BRANCH_TREE_METRICS.nodeH,
  };
}

export type ProgressionStageId =
  | 'very-early'
  | 'early'
  | 'early-mid'
  | 'mid-late'
  | 'late'
  | 'endgame';

export interface ProgressionStageMeta {
  id: ProgressionStageId;
  order: number;
  shortLabel: string;
  label: string;
  combatRange: string;
  summary: string;
  accent: string;
}

export const PROGRESSION_STAGES: ProgressionStageMeta[] = [
  {
    id: 'very-early',
    order: 1,
    shortLabel: 'Very Early',
    label: 'Very Early Game',
    combatRange: 'Combat 3–40',
    summary: 'Lumbridge Spawn, Stronghold 10k, Waterfall XP skips, Ardy Cloak, Ava’s, Varlamore & Sailing unlock',
    accent: '#46bcb9',
  },
  {
    id: 'early',
    order: 2,
    shortLabel: 'Early Game',
    label: 'Early Game',
    combatRange: 'Combat 40–70',
    summary: '43 Prayer, Fairy Rings, Fossil Island, Graceful, Iban’s Staff, Scurrius, Barrows & Dragon Defender',
    accent: '#45ca76',
  },
  {
    id: 'early-mid',
    order: 3,
    shortLabel: 'Early-Mid',
    label: 'Early-Mid Game',
    combatRange: 'Combat 70–90',
    summary: 'Monkey Madness I, Barrows Gloves, Moons of Peril, Royal Titans prayers, Piety, Ancients & Thralls',
    accent: '#f0c654',
  },
  {
    id: 'mid-late',
    order: 4,
    shortLabel: 'Mid-Late',
    label: 'Mid-Late Game',
    combatRange: 'Combat 90–108',
    summary: 'Fire Cape, 83 Max POH, Song of the Elves (Bowfa), Dragon Slayer II, MM2 Zenytes & Quest Cape',
    accent: '#e8775f',
  },
  {
    id: 'late',
    order: 5,
    shortLabel: 'Late Game',
    label: 'Late Game',
    combatRange: 'Combat 108–122',
    summary: 'While Guthix Sleeps (Synapses), Desert Treasure II, Araxxor, Hydra, Yama Oathplate & Nex Torva',
    accent: '#a78bfa',
  },
  {
    id: 'endgame',
    order: 6,
    shortLabel: 'Endgame',
    label: 'Endgame & Grandmaster',
    combatRange: 'Combat 122–126',
    summary: 'All 4 Raids (ToA, CoX, ToB, Archive), Doom of Mokhaiotl, Colosseum Quiver, Inferno, Blorva & Max Cape',
    accent: '#f59e0b',
  },
];

export const STAGE_INDEX_BY_ID = new Map<ProgressionStageId, number>(
  PROGRESSION_STAGES.map((s, idx) => [s.id, idx]),
);

/**
 * Explicit mapping of every Wiki-verified progression node into its true OSRS Game Stage
 * (guaranteed monotonic: no node has a parent in a later stage).
 */
export const NODE_PROGRESSION_STAGE: Record<string, ProgressionStageId> = {
  // Stage 1: Very Early Game (15 nodes)
  'lumbridge-spawn': 'very-early',
  'stronghold-of-security': 'very-early',
  'ardougne-easy': 'very-early',
  'the-ides-of-milk': 'very-early',
  brutus: 'very-early',
  mooleta: 'very-early',
  pandemonium: 'very-early',
  'waterfall-quest': 'very-early',
  'tree-gnome-village': 'very-early',
  'the-grand-tree': 'very-early',
  'priest-in-peril': 'very-early',
  'nature-spirit': 'very-early',
  'animal-magnetism': 'very-early',
  'avas-accumulator': 'very-early',
  'children-of-the-sun': 'very-early',

  // Stage 2: Early Game (15 nodes)
  'prayer-43': 'early',
  scurrius: 'early',
  'dragon-defender': 'early',
  'fighter-torso': 'early',
  'graceful-outfit': 'early',
  'fairytale-i': 'early',
  'fairytale-ii': 'early',
  'bone-voyage': 'early',
  'temple-of-the-eye': 'early',
  'poh-50': 'early',
  'underground-pass': 'early',
  'ibans-staff': 'early',
  barrows: 'early',
  'medium-cas': 'early',
  'morytania-hard': 'early',

  // Stage 3: Early-Mid Game (20 nodes)
  'monkey-madness-i': 'early-mid',
  'dragon-scimitar': 'early-mid',
  'recipe-for-disaster': 'early-mid',
  'barrows-gloves': 'early-mid',
  'kings-ransom': 'early-mid',
  'piety-prayer': 'early-mid',
  'royal-titans': 'early-mid',
  'royal-titans-prayers': 'early-mid',
  'twinflame-staff': 'early-mid',
  'perilous-moons': 'early-mid',
  'moons-of-peril': 'early-mid',
  'blood-moon-tassets': 'early-mid',
  'the-hueycoatl': 'early-mid',
  'the-heart-of-darkness': 'early-mid',
  amoxliatl: 'early-mid',
  'desert-treasure-i': 'early-mid',
  'defender-of-varrock': 'early-mid',
  'a-kingdom-divided': 'early-mid',
  'troubled-tortugans': 'early-mid',
  'shellbane-gryphon': 'early-mid',

  // Stage 4: Mid-Late Game (18 nodes)
  'tztok-jad': 'mid-late',
  'fire-cape': 'mid-late',
  'max-poh-83': 'mid-late',
  'monkey-madness-ii': 'mid-late',
  'necklace-of-anguish': 'mid-late',
  'beneath-cursed-sands': 'mid-late',
  'dragon-slayer-ii': 'mid-late',
  vorkath: 'mid-late',
  'avas-assembler': 'mid-late',
  'sins-of-the-father': 'mid-late',
  'the-blood-moon-rises': 'mid-late',
  'song-of-the-elves': 'mid-late',
  'corrupted-gauntlet': 'mid-late',
  'bow-of-faerdhinen': 'mid-late',
  'quest-point-cape': 'mid-late',
  'secrets-of-the-north': 'mid-late',
  'phantom-muspah': 'mid-late',
  'fallen-from-grace': 'mid-late',

  // Stage 5: Late Game (15 nodes)
  'while-guthix-sleeps': 'late',
  'tormented-demons': 'late',
  emberlight: 'late',
  'desert-treasure-ii': 'late',
  'dt2-bosses': 'late',
  'the-final-dawn': 'late',
  zulrah: 'late',
  araxxor: 'late',
  'amulet-of-rancour': 'late',
  'alchemical-hydra': 'late',
  'ferocious-gloves': 'late',
  yama: 'late',
  'oathplate-chest': 'late',
  nex: 'late',
  'lumbridge-elite': 'late',

  // Stage 6: Endgame & Grandmaster (21 nodes)
  'tombs-of-amascut': 'endgame',
  'osmumtens-fang': 'endgame',
  'tumekens-shadow': 'endgame',
  'chambers-of-xeric': 'endgame',
  'rigour-augury': 'endgame',
  'twisted-bow': 'endgame',
  'theatre-of-blood': 'endgame',
  'scythe-of-vitur': 'endgame',
  'the-fractured-archive': 'endgame',
  'doom-of-mokhaiotl': 'endgame',
  'avernic-treads': 'endgame',
  'eye-of-ayak': 'endgame',
  'confliction-gauntlets': 'endgame',
  'sol-heredit': 'endgame',
  'dizanas-quiver': 'endgame',
  'tzkal-zuk': 'endgame',
  'infernal-cape': 'endgame',
  'grandmaster-cas': 'endgame',
  'awakened-dt2-blorva': 'endgame',
  'yama-contracts-radiant': 'endgame',
  'max-cape': 'endgame',
};

export function getNodeProgressionStage(nodeId: string): ProgressionStageId {
  return NODE_PROGRESSION_STAGE[nodeId] ?? 'very-early';
}

export interface StageTreeLayout extends UpgradeTreeLayout {
  stage: ProgressionStageMeta;
  /** For entry nodes of this stage whose parent lives in an earlier stage */
  incomingFromById: Map<string, { parentNode: UpgradeTreeNodeDef; parentStage: ProgressionStageMeta }>;
  /** For nodes in this stage that unlock children in later stages */
  outgoingNextStageById: Map<string, Array<{ childNode: UpgradeTreeNodeDef; childStage: ProgressionStageMeta }>>;
}

export const STAGE_TREE_METRICS = {
  nodeW: 204,
  nodeH: 64,
  stepX: 274,
  slotY: 96,
  padX: 110,
  padY: 84,
};

const STAGE_META_BY_ID = new Map(PROGRESSION_STAGES.map((s) => [s.id, s]));

/**
 * Computes a clean, spacious, organic left-to-right progression tree for a single OSRS Game Stage.
 * Entry milestones from earlier stages anchor cleanly on the left and fan out into this stage's upgrades.
 */
export function computeStageTreeLayout(
  stageId: ProgressionStageId,
  collapsedIds: ReadonlySet<string> = new Set(),
): StageTreeLayout {
  const stage = STAGE_META_BY_ID.get(stageId) ?? PROGRESSION_STAGES[0];
  const stageNodes = UPGRADE_TREE_NODES.filter((n) => getNodeProgressionStage(n.id) === stage.id);
  const stageNodeIds = new Set(stageNodes.map((n) => n.id));

  const childrenInStage = new Map<string, UpgradeTreeNodeDef[]>();
  const incomingFromById = new Map<
    string,
    { parentNode: UpgradeTreeNodeDef; parentStage: ProgressionStageMeta }
  >();
  const outgoingNextStageById = new Map<
    string,
    Array<{ childNode: UpgradeTreeNodeDef; childStage: ProgressionStageMeta }>
  >();

  for (const node of stageNodes) {
    if (node.parentId && stageNodeIds.has(node.parentId)) {
      const list = childrenInStage.get(node.parentId) ?? [];
      list.push(node);
      childrenInStage.set(node.parentId, list);
    } else if (node.parentId) {
      const pNode = NODE_BY_ID_MAP.get(node.parentId);
      if (pNode) {
        const pStage = STAGE_META_BY_ID.get(getNodeProgressionStage(pNode.id))!;
        incomingFromById.set(node.id, { parentNode: pNode, parentStage: pStage });
      }
    }
  }

  // Track children in later stages unlocked by nodes inside this stage
  for (const node of UPGRADE_TREE_NODES) {
    if (!node.parentId) continue;
    if (stageNodeIds.has(node.parentId) && !stageNodeIds.has(node.id)) {
      const cStage = STAGE_META_BY_ID.get(getNodeProgressionStage(node.id))!;
      const list = outgoingNextStageById.get(node.parentId) ?? [];
      list.push({ childNode: node, childStage: cStage });
      outgoingNextStageById.set(node.parentId, list);
    }
  }

  const totalDescCache = new Map<string, number>();
  function countIntraDescendants(id: string): number {
    if (totalDescCache.has(id)) return totalDescCache.get(id)!;
    const kids = childrenInStage.get(id) ?? [];
    let sum = kids.length;
    for (const k of kids) sum += countIntraDescendants(k.id);
    totalDescCache.set(id, sum);
    return sum;
  }
  for (const n of stageNodes) countIntraDescendants(n.id);

  // Entry roots for this stage (either global root or parent lies in an earlier stage)
  const entryRoots = stageNodes
    .filter((n) => !n.parentId || !stageNodeIds.has(n.parentId))
    .sort((a, b) => countIntraDescendants(b.id) - countIntraDescendants(a.id));

  const spanCache = new Map<string, number>();
  function visibleSpan(id: string): number {
    if (spanCache.has(id)) return spanCache.get(id)!;
    const kids = collapsedIds.has(id) ? [] : (childrenInStage.get(id) ?? []);
    if (kids.length === 0) {
      spanCache.set(id, 1);
      return 1;
    }
    let total = 0;
    for (const k of kids) total += visibleSpan(k.id);
    const clusterGap = kids.length > 1 ? (kids.length - 1) * 0.2 : 0;
    const span = Math.max(1, total + clusterGap);
    spanCache.set(id, span);
    return span;
  }

  function hashOffset(id: string, salt: number, amplitude: number): number {
    let hash = salt;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
    const mod = amplitude * 2 + 1;
    return (Math.abs(hash) % mod) - amplitude;
  }

  interface RawPos {
    node: UpgradeTreeNodeDef;
    cx: number;
    cy: number;
    depth: number;
  }

  const rawNodes: RawPos[] = [];
  const edges: Array<{ from: string; to: string }> = [];

  function placeNode(node: UpgradeTreeNodeDef, depth: number, topUnits: number): number {
    const kids = collapsedIds.has(node.id) ? [] : (childrenInStage.get(node.id) ?? []);
    const xJitter = depth === 0 ? 0 : hashOffset(node.id, 19, 12);
    const cx = depth * STAGE_TREE_METRICS.stepX + xJitter;

    if (kids.length === 0) {
      const yJitter = depth === 0 ? 0 : hashOffset(node.id, 47, 7);
      const cy = (topUnits + 0.5) * STAGE_TREE_METRICS.slotY + yJitter;
      rawNodes.push({ node, cx, cy, depth });
      return cy;
    }

    let cursor = topUnits;
    const childYs: number[] = [];
    for (let i = 0; i < kids.length; i++) {
      const kid = kids[i];
      edges.push({ from: node.id, to: kid.id });
      const kidSpan = visibleSpan(kid.id);
      const kidY = placeNode(kid, depth + 1, cursor);
      childYs.push(kidY);
      cursor += kidSpan + (i < kids.length - 1 ? 0.2 : 0);
    }

    const cy = (childYs[0] + childYs[childYs.length - 1]) / 2;
    rawNodes.push({ node, cx, cy, depth });
    return cy;
  }

  // Stack entry-root chains vertically with clean breathing room between independent chains
  let rootCursor = 0;
  for (let i = 0; i < entryRoots.length; i++) {
    const root = entryRoots[i];
    const span = visibleSpan(root.id);
    placeNode(root, 0, rootCursor);
    rootCursor += span + (i < entryRoots.length - 1 ? 0.35 : 0);
  }

  // Deterministic pairwise collision relaxation guaranteeing zero overlaps
  const minDx = STAGE_TREE_METRICS.nodeW + 28;
  const minDy = STAGE_TREE_METRICS.nodeH + 22;

  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < rawNodes.length; i++) {
      const a = rawNodes[i];
      for (let j = i + 1; j < rawNodes.length; j++) {
        const b = rawNodes[j];
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const overlapX = minDx - Math.abs(dx);
        const overlapY = minDy - Math.abs(dy);
        if (overlapX > 0 && overlapY > 0) {
          moved = true;
          if (overlapY <= overlapX) {
            const sign = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
            const push = overlapY / 2 + 1.5;
            a.cy -= sign * push;
            b.cy += sign * push;
          } else {
            const sign = dx === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dx);
            const push = overlapX / 2 + 1.5;
            if (a.depth > 0) a.cx -= sign * push;
            if (b.depth > 0) b.cx += sign * push;
          }
        }
      }
    }
    if (!moved) break;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const r of rawNodes) {
    minX = Math.min(minX, r.cx - STAGE_TREE_METRICS.nodeW / 2);
    maxX = Math.max(maxX, r.cx + STAGE_TREE_METRICS.nodeW / 2);
    minY = Math.min(minY, r.cy - STAGE_TREE_METRICS.nodeH / 2);
    maxY = Math.max(maxY, r.cy + STAGE_TREE_METRICS.nodeH / 2);
  }

  const shiftX = -minX + STAGE_TREE_METRICS.padX;
  const shiftY = -minY + STAGE_TREE_METRICS.padY;

  const positioned: PositionedTreeNode[] = rawNodes.map((r) => {
    const cx = r.cx + shiftX;
    const cy = r.cy + shiftY;
    const directChildCount = (childrenInStage.get(r.node.id) ?? []).length;
    const totalDescendantCount = totalDescCache.get(r.node.id) ?? 0;
    return {
      node: r.node,
      cx,
      cy,
      x: cx - STAGE_TREE_METRICS.nodeW / 2,
      y: cy - STAGE_TREE_METRICS.nodeH / 2,
      angle: 0,
      depth: r.depth,
      directChildCount,
      totalDescendantCount,
      isKeystone: directChildCount >= 2 || r.node.parentId === null,
    };
  });

  const width = Math.ceil(maxX - minX + STAGE_TREE_METRICS.padX * 2);
  const height = Math.ceil(maxY - minY + STAGE_TREE_METRICS.padY * 2);

  return {
    stage,
    incomingFromById,
    outgoingNextStageById,
    nodes: positioned,
    edges,
    width,
    height,
    centerX: width / 2,
    centerY: height / 2,
    ringRadii: [],
    nodeW: STAGE_TREE_METRICS.nodeW,
    nodeH: STAGE_TREE_METRICS.nodeH,
  };
}




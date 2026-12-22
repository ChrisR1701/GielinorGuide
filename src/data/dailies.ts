import type { DailyActivity } from '../types/osrs';

export const DAILIES: DailyActivity[] = [
  {
    id: 'birdhouse-runs',
    title: 'Birdhouse Runs',
    cadence: 'Hourly',
    wikiTitle: 'Bird house trapping',
    intensity: 'afk',
    summary: '2-minute Fossil Island loop every 50 minutes for effortless Hunter XP, bird nests, and tree seeds.',
    reward: 'Fast passive Hunter XP + Saradomin brew nests & Spirit/Tree seeds',
    requires: {
      skills: { hunter: 5, crafting: 5 },
      quests: ['bone-voyage'],
    },
  },
  {
    id: 'herb-runs',
    title: 'Herb Runs',
    cadence: 'Hourly',
    wikiTitle: 'Herb run',
    intensity: 'afk',
    summary: '5-minute Farming loop across herb patches every 80 minutes (wear Magic secateurs!).',
    reward: 'Consistent GP (Main) or core Herblore potions (Ironman)',
    requires: {
      skills: { farming: 32 },
      quests: ['fairytale-i'],
    },
  },
  {
    id: 'tree-runs',
    title: 'Tree & Fruit Tree Runs',
    cadence: 'Daily',
    wikiTitle: 'Tree patch',
    intensity: 'afk',
    summary: 'Plant Willow/Maple/Yew/Magic + Fruit trees once a day for huge bursts of Farming XP.',
    reward: 'Fastest passive path to 70–99 Farming',
    requires: {
      skills: { farming: 15 },
    },
  },
  {
    id: 'farming-contracts',
    title: 'Farming Contracts',
    cadence: 'Daily',
    wikiTitle: 'Farming Guild',
    intensity: 'afk',
    summary: 'Complete Jane’s seed contracts in the Farming Guild for Seed Packs.',
    reward: 'Sustains all herb & tree seeds (essential for Ironman)',
    requires: {
      skills: { farming: 45 },
    },
  },
  {
    id: 'daily-battlestaves',
    title: 'Zaff’s Discounted Battlestaves',
    cadence: 'Daily',
    wikiTitle: 'Varrock Diary',
    intensity: 'afk',
    summary: 'Claim 30+ daily discounted battlestaves from Zaff in Varrock Square.',
    reward: 'Free daily GP (Main) or Crafting XP + alch GP (Ironman)',
    requires: {
      diaries: ['varrock-medium'],
    },
  },
  {
    id: 'kingdom-miscellania',
    title: 'Kingdom of Miscellania',
    cadence: 'Daily',
    wikiTitle: 'Managing Miscellania',
    intensity: 'afk',
    summary: 'Keep approval near 100% and coffer topped up above 750k GP for passive resources.',
    reward: 'Passive Teak/Mahogany logs, herbs, and coal',
    requires: {
      quests: ['throne-of-miscellania'],
    },
  },
  {
    id: 'tears-of-guthix-weekly',
    title: 'Tears of Guthix',
    cadence: 'Weekly',
    wikiTitle: 'Tears of Guthix',
    intensity: 'active',
    summary: 'Collect blue tears in Lumbridge Swamp Caves once per week.',
    reward: 'Free XP directly into your lowest-level skill',
    requires: {
      quests: ['tears-of-guthix'],
    },
  },
];

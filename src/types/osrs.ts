export const SKILL_NAMES = [
  'attack',
  'strength',
  'defence',
  'ranged',
  'prayer',
  'magic',
  'runecraft',
  'construction',
  'hitpoints',
  'agility',
  'herblore',
  'thieving',
  'crafting',
  'fletching',
  'slayer',
  'hunter',
  'mining',
  'smithing',
  'fishing',
  'cooking',
  'firemaking',
  'woodcutting',
  'farming',
  'sailing',
] as const;

export type SkillName = (typeof SKILL_NAMES)[number];

export type AccountMode = 'main' | 'ironman';
export type GameStage = 'early' | 'mid' | 'late' | 'endgame';
export type ActivityIntensity = 'afk' | 'active';
export type QuestStatus = 0 | 1 | 2; // 0 = Not started, 1 = In progress, 2 = Completed

export type DiaryRegion =
  | 'Ardougne'
  | 'Desert'
  | 'Falador'
  | 'Fremennik'
  | 'Kandarin'
  | 'Karamja'
  | 'Kourend & Kebos'
  | 'Lumbridge & Draynor'
  | 'Morytania'
  | 'Varrock'
  | 'Western Provinces'
  | 'Wilderness';

export type DiaryTier = 'Easy' | 'Medium' | 'Hard' | 'Elite';

export interface SkillProgress {
  level: number;
  xp: number;
}

export type SkillMap = Record<SkillName, SkillProgress>;

export interface CustomTask {
  id: string;
  title: string;
  notes?: string;
  wikiTitle?: string;
  intensity: ActivityIntensity;
  completed: boolean;
  createdAt: string;
}

export interface SyncStatus {
  wikiSync: boolean;
  wom: boolean;
  lastSyncedAt?: string;
  message?: string;
}

export interface AccountProfile {
  rsn: string;
  accountMode: AccountMode;
  skills: SkillMap;
  questStatuses: Record<string, QuestStatus>; // keyed by QuestNode.id
  completedDiaries: string[]; // keyed by DiaryMilestone.id
  completedMilestones: string[]; // keyed by AccountMilestone.id
  ownedGear: string[]; // keyed by GearItem.id
  bossKcs: Record<string, number>; // keyed by WOM boss metric
  combatAchievementCount?: number;
  pinnedGoalId?: string; // QuestNode.id | DiaryMilestone.id | BossMilestone.id | AccountMilestone.id
  dailyCheckedAt: Record<string, string>; // dailyId -> ISO date YYYY-MM-DD
  customTasks: CustomTask[];
  syncStatus?: SyncStatus;
}

export interface Requirement {
  skills?: Partial<Record<SkillName, number>>;
  quests?: string[]; // QuestNode.id
  diaries?: string[]; // DiaryMilestone.id
}

export type QuestChain =
  | 'early-xp'
  | 'mobility'
  | 'mid-milestones'
  | 'spellbooks-gear'
  | 'late-gateways';

export interface QuestNode {
  id: string;
  title: string;
  wikiSyncName: string; // Exact quest name returned by WikiSync API
  wikiTitle: string; // Canonical OSRS Wiki page title
  chain: QuestChain;
  stage: GameStage;
  intensity: ActivityIntensity;
  impact: number; // 1-100 progression weight
  ironmanBoost?: number; // extra priority weight for Ironman
  summary: string;
  whyItMatters: string;
  unlocks: string[];
  mainAdvice: string;
  ironmanAdvice: string;
  requires: Requirement;
}

export interface DiaryMilestone {
  id: string;
  region: DiaryRegion;
  tier: DiaryTier;
  title: string;
  wikiTitle: string;
  wikiAnchor?: string;
  stage: GameStage;
  impact: number;
  ironmanBoost?: number;
  summary: string;
  whyItMatters: string;
  unlocks: string[];
  mainAdvice: string;
  ironmanAdvice: string;
  requires: Requirement;
}

export interface AccountMilestone {
  id: string;
  title: string;
  wikiTitle: string;
  wikiAnchor?: string;
  stage: GameStage;
  impact: number;
  ironmanBoost?: number;
  summary: string;
  whyItMatters: string;
  mainAdvice: string;
  ironmanAdvice: string;
  requires: Requirement;
  /** If true, meeting all skill/quest/diary requirements automatically marks this milestone complete */
  autoCompleteOnRequirements?: boolean;
  /** Optional Combat Achievement count threshold to auto-complete */
  autoCompleteAtCaCount?: number;
}

export type CombatStyle = 'melee' | 'ranged' | 'magic';
export type GearSlot =
  | 'weapon'
  | 'head'
  | 'chest'
  | 'legs'
  | 'cape'
  | 'neck'
  | 'gloves'
  | 'boots'
  | 'offhand'
  | 'ring';

export interface GearItem {
  id: string;
  name: string;
  wikiTitle: string;
  style: CombatStyle;
  slot: GearSlot;
  tier: number; // 1 = early, 2 = early-mid, 3 = mid, 4 = mid-late, 5 = late, 6 = endgame
  stage: GameStage;
  impact: number;
  ironmanBoost?: number;
  collectionLogItemIds?: number[];
  whyItMatters: string;
  mainSource: string;
  ironmanSource: string;
  requires: Requirement;
}

export interface SkillingBracket {
  minLevel: number;
  maxLevel: number;
  title: string;
  wikiTitle: string;
  intensity: ActivityIntensity;
  unlockNote?: string;
  mainMethod: string;
  ironmanMethod: string;
  requires?: Requirement;
}

export interface SkillGuide {
  skill: SkillName;
  label: string;
  category: 'combat' | 'gathering' | 'artisan' | 'support';
  color: string;
  wikiTitle: string;
  questSkips: Array<{ questId: string; note: string }>;
  brackets: SkillingBracket[];
}

export interface BossMilestone {
  id: string;
  name: string;
  wikiTitle: string;
  womMetric: string; // metric key in Wise Old Man latestSnapshot.data.bosses
  stage: GameStage;
  tier: number; // 1..6 progression ladder order (Easy -> Grandmaster)
  impact: number;
  summary: string;
  whyItMatters: string;
  keyDrops: string[];
  recommendedGear: string;
  mainAdvice: string;
  ironmanAdvice: string;
  requires: Requirement;
}

export interface DailyActivity {
  id: string;
  title: string;
  cadence: 'Hourly' | 'Daily' | 'Weekly';
  wikiTitle: string;
  intensity: ActivityIntensity;
  summary: string;
  reward: string;
  requires: Requirement;
}

export type RecommendationCategory = 'quest' | 'diary' | 'gear' | 'skilling' | 'boss';
export type ReadinessStatus = 'in_progress' | 'ready' | 'almost_ready' | 'upcoming';

export interface MissingSkill {
  skill: SkillName;
  current: number;
  required: number;
}

export interface Recommendation {
  id: string;
  targetId: string;
  category: RecommendationCategory;
  title: string;
  subtitle: string;
  whyItMatters: string;
  modeAdvice: string;
  intensity: ActivityIntensity;
  readiness: ReadinessStatus;
  missingSkills: MissingSkill[];
  missingQuests: string[]; // QuestNode titles
  missingDiaries: string[]; // DiaryMilestone titles
  priorityScore: number;
  wikiUrl: string;
  canPin?: boolean;
  canComplete?: boolean;
}

export interface GoalStep {
  id: string;
  type: 'skill' | 'quest' | 'diary' | 'goal';
  title: string;
  detail: string;
  completed: boolean;
  inProgress?: boolean;
  wikiUrl: string;
}

export interface GoalPath {
  goalId: string;
  title: string;
  category: 'quest' | 'diary' | 'boss' | 'milestone';
  wikiUrl: string;
  whyItMatters: string;
  completedSteps: number;
  totalSteps: number;
  percent: number;
  steps: GoalStep[];
}

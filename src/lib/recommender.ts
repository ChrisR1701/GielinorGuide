import { BOSSES } from '../data/bosses';
import { DAILIES } from '../data/dailies';
import { GEAR_ITEMS } from '../data/gear';
import { ACCOUNT_MILESTONES } from '../data/milestones';
import { DIARIES, QUESTS } from '../data/quests';
import { SKILL_GUIDES } from '../data/skills';
import type {
  AccountMilestone,
  AccountProfile,
  ActivityIntensity,
  DailyActivity,
  GameStage,
  GoalPath,
  GoalStep,
  MissingSkill,
  ReadinessStatus,
  Recommendation,
  RecommendationCategory,
  Requirement,
  SkillName,
} from '../types/osrs';
import { calculateCombatLevel, calculateTotalLevel } from './combat';
import { getWikiUrl } from './wiki';

const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
const DIARY_BY_ID = new Map(DIARIES.map((d) => [d.id, d]));
const BOSS_BY_ID = new Map(BOSSES.map((b) => [b.id, b]));
const MILESTONE_BY_ID = new Map(ACCOUNT_MILESTONES.map((m) => [m.id, m]));
const SKILL_BY_NAME = new Map(SKILL_GUIDES.map((s) => [s.skill, s]));

const STAGE_ORDER: Record<GameStage, number> = {
  early: 0,
  mid: 1,
  late: 2,
  endgame: 3,
};

export function calculateAccountStage(profile: AccountProfile): GameStage {
  const combat = calculateCombatLevel(profile.skills);
  const total = calculateTotalLevel(profile.skills);
  const hasSote = profile.questStatuses['song-of-the-elves'] === 2;
  const hasDs2 = profile.questStatuses['dragon-slayer-ii'] === 2;
  const hasBarrowsGloves = profile.questStatuses['recipe-for-disaster'] === 2;

  if (total >= 1900 && combat >= 110 && hasSote && hasDs2) return 'endgame';
  if (total >= 1500 || (combat >= 95 && (hasSote || hasDs2))) return 'late';
  if (total >= 900 || combat >= 70 || hasBarrowsGloves) return 'mid';
  return 'early';
}

export function evaluateRequirements(
  req: Requirement,
  profile: AccountProfile,
): {
  met: boolean;
  almostReady: boolean;
  missingSkills: MissingSkill[];
  missingQuests: string[];
  missingDiaries: string[];
  totalSkillGap: number;
} {
  const missingSkills: MissingSkill[] = [];
  let totalSkillGap = 0;

  if (req.skills) {
    for (const [skillKey, required] of Object.entries(req.skills)) {
      if (!required) continue;
      const skill = skillKey as SkillName;
      const current = profile.skills[skill]?.level ?? 1;
      if (current < required) {
        missingSkills.push({ skill, current, required });
        totalSkillGap += required - current;
      }
    }
  }

  const missingQuests: string[] = [];
  if (req.quests) {
    for (const questId of req.quests) {
      if (profile.questStatuses[questId] !== 2) {
        missingQuests.push(QUEST_BY_ID.get(questId)?.title ?? questId);
      }
    }
  }

  const missingDiaries: string[] = [];
  if (req.diaries) {
    for (const diaryId of req.diaries) {
      if (!profile.completedDiaries.includes(diaryId)) {
        missingDiaries.push(DIARY_BY_ID.get(diaryId)?.title ?? diaryId);
      }
    }
  }

  const met =
    missingSkills.length === 0 &&
    missingQuests.length === 0 &&
    missingDiaries.length === 0;

  const almostReady =
    !met &&
    missingDiaries.length === 0 &&
    missingQuests.length <= 1 &&
    missingSkills.length <= 2 &&
    totalSkillGap <= 10;

  return {
    met,
    almostReady,
    missingSkills,
    missingQuests,
    missingDiaries,
    totalSkillGap,
  };
}

function stageProximityBonus(itemStage: GameStage, accountStage: GameStage): number {
  const diff = STAGE_ORDER[itemStage] - STAGE_ORDER[accountStage];
  if (diff === 0) return 22;
  if (diff === -1) return 18; // Still-uncompleted earlier milestone = high priority cleanup!
  if (diff === 1) return 6;
  return -18;
}

export interface RecommendationFilters {
  category?: RecommendationCategory | 'all';
  readiness?: 'all' | 'ready' | 'almost_ready';
  intensity?: 'all' | ActivityIntensity;
  limit?: number;
}

export function getRecommendations(
  profile: AccountProfile,
  filters?: RecommendationFilters,
): Recommendation[] {
  const stage = calculateAccountStage(profile);
  const isIron = profile.accountMode === 'ironman';
  const recs: Recommendation[] = [];

  // 1. Quests
  for (const quest of QUESTS) {
    const status = profile.questStatuses[quest.id] ?? 0;
    if (status === 2) continue;

    const evalReq = evaluateRequirements(quest.requires, profile);
    const readiness: ReadinessStatus =
      status === 1
        ? 'in_progress'
        : evalReq.met
          ? 'ready'
          : evalReq.almostReady
            ? 'almost_ready'
            : 'upcoming';

    if (readiness === 'upcoming') continue;

    const readinessScore =
      readiness === 'in_progress' ? 45 : readiness === 'ready' ? 32 : 12 - evalReq.totalSkillGap;

    const score =
      quest.impact +
      readinessScore +
      stageProximityBonus(quest.stage, stage) +
      (isIron ? quest.ironmanBoost ?? 0 : 0);

    recs.push({
      id: `quest:${quest.id}`,
      targetId: quest.id,
      category: 'quest',
      title: quest.title,
      subtitle: quest.unlocks.slice(0, 2).join(' • '),
      whyItMatters: quest.whyItMatters,
      modeAdvice: isIron ? quest.ironmanAdvice : quest.mainAdvice,
      intensity: quest.intensity,
      readiness,
      missingSkills: evalReq.missingSkills,
      missingQuests: evalReq.missingQuests,
      missingDiaries: evalReq.missingDiaries,
      priorityScore: score,
      wikiUrl: getWikiUrl(quest.wikiTitle),
      canPin: true,
      canComplete: true,
    });
  }

  // 2. High-Impact Achievement Diaries
  for (const diary of DIARIES) {
    if (profile.completedDiaries.includes(diary.id)) continue;

    const evalReq = evaluateRequirements(diary.requires, profile);
    const readiness: ReadinessStatus = evalReq.met
      ? 'ready'
      : evalReq.almostReady
        ? 'almost_ready'
        : 'upcoming';

    if (readiness === 'upcoming') continue;

    const readinessScore = readiness === 'ready' ? 28 : 10 - evalReq.totalSkillGap;
    const score =
      diary.impact +
      readinessScore +
      stageProximityBonus(diary.stage, stage) +
      (isIron ? diary.ironmanBoost ?? 0 : 0);

    recs.push({
      id: `diary:${diary.id}`,
      targetId: diary.id,
      category: 'diary',
      title: diary.title,
      subtitle: diary.unlocks.slice(0, 2).join(' • '),
      whyItMatters: diary.whyItMatters,
      modeAdvice: isIron ? diary.ironmanAdvice : diary.mainAdvice,
      intensity: 'active',
      readiness,
      missingSkills: evalReq.missingSkills,
      missingQuests: evalReq.missingQuests,
      missingDiaries: evalReq.missingDiaries,
      priorityScore: score,
      wikiUrl: getWikiUrl(diary.wikiTitle, diary.wikiAnchor),
      canPin: true,
      canComplete: true,
    });
  }

  // 3. Gear Upgrades (only recommend the next unowned upgrade per style+slot!)
  const ownedSet = new Set(profile.ownedGear);
  const highestOwnedTier = new Map<string, number>();
  for (const item of GEAR_ITEMS) {
    if (ownedSet.has(item.id)) {
      const key = `${item.style}:${item.slot}`;
      highestOwnedTier.set(key, Math.max(highestOwnedTier.get(key) ?? 0, item.tier));
    }
  }

  const nextGearBySlot = new Map<string, (typeof GEAR_ITEMS)[number]>();
  for (const item of [...GEAR_ITEMS].sort((a, b) => a.tier - b.tier)) {
    const key = `${item.style}:${item.slot}`;
    if (ownedSet.has(item.id)) continue;
    if (item.tier <= (highestOwnedTier.get(key) ?? 0)) continue;
    if (!nextGearBySlot.has(key)) {
      nextGearBySlot.set(key, item);
    }
  }

  for (const item of nextGearBySlot.values()) {
    const evalReq = evaluateRequirements(item.requires, profile);
    const readiness: ReadinessStatus = evalReq.met
      ? 'ready'
      : evalReq.almostReady
        ? 'almost_ready'
        : 'upcoming';
    if (readiness === 'upcoming') continue;

    const readinessScore = readiness === 'ready' ? 24 : 8 - evalReq.totalSkillGap;
    const score =
      item.impact +
      readinessScore +
      stageProximityBonus(item.stage, stage) +
      (isIron ? item.ironmanBoost ?? 0 : 0);

    recs.push({
      id: `gear:${item.id}`,
      targetId: item.id,
      category: 'gear',
      title: `Upgrade to ${item.name}`,
      subtitle: `${item.style.toUpperCase()} • ${item.slot.toUpperCase()}`,
      whyItMatters: item.whyItMatters,
      modeAdvice: isIron ? item.ironmanSource : item.mainSource,
      intensity: 'active',
      readiness,
      missingSkills: evalReq.missingSkills,
      missingQuests: evalReq.missingQuests,
      missingDiaries: evalReq.missingDiaries,
      priorityScore: score,
      wikiUrl: getWikiUrl(item.wikiTitle),
      canComplete: true,
    });
  }

  // 4. Skilling Progression Recommendations (AFK & Active options based on current bracket)
  for (const guide of SKILL_GUIDES) {
    const level = profile.skills[guide.skill]?.level ?? 1;
    if (level >= 99) continue;

    const bracket =
      guide.brackets.find((b) => level >= b.minLevel && level < b.maxLevel) ??
      guide.brackets[guide.brackets.length - 1];

    if (!bracket) continue;

    // Surface highest-impact skilling milestones (low/mid bottlenecks or AFK staples)
    const isMilestoneSkill =
      (guide.skill === 'prayer' && level < 43) ||
      (guide.skill === 'magic' && level < 55) ||
      (guide.skill === 'agility' && level < 60) ||
      (guide.skill === 'farming' && level < 65) ||
      (guide.skill === 'hunter' && level < 70) ||
      (guide.skill === 'mining' && level < 70) ||
      (guide.skill === 'slayer' && level < 75) ||
      (guide.skill === 'runecraft' && level < 65) ||
      (guide.skill === 'fishing' && level < 70) ||
      (guide.skill === 'woodcutting' && level < 70) ||
      (guide.skill === 'firemaking' && level < 75) ||
      (guide.skill === 'herblore' && level < 70) ||
      (guide.skill === 'construction' && level < 83);

    if (!isMilestoneSkill) continue;

    const urgency =
      guide.skill === 'prayer' && level < 43
        ? 95
        : guide.skill === 'magic' && level < 55
          ? 86
          : guide.skill === 'agility' && level < 50
            ? 84
            : 76;

    recs.push({
      id: `skilling:${guide.skill}`,
      targetId: guide.skill,
      category: 'skilling',
      title: `Train ${guide.label} (Lv ${level}) → ${bracket.title}`,
      subtitle: `${guide.label} ${bracket.minLevel}–${bracket.maxLevel} • ${bracket.intensity.toUpperCase()}`,
      whyItMatters:
        bracket.unlockNote ??
        `Smooth ${guide.label} training bracket for your current level (${level}).`,
      modeAdvice: isIron ? bracket.ironmanMethod : bracket.mainMethod,
      intensity: bracket.intensity,
      readiness: 'ready',
      missingSkills: [],
      missingQuests: [],
      missingDiaries: [],
      priorityScore: urgency + (bracket.intensity === 'afk' ? 4 : 0),
      wikiUrl: getWikiUrl(bracket.wikiTitle),
    });
  }

  // 5. Bossing Milestones (next un-killed or low-KC bosses you qualify for)
  for (const boss of BOSSES) {
    const kc = profile.bossKcs[boss.womMetric] ?? 0;
    if (kc >= 5 && boss.id !== 'tztok-jad') continue;
    if (boss.id === 'tztok-jad' && (kc >= 1 || ownedSet.has('fire-cape'))) continue;

    const evalReq = evaluateRequirements(boss.requires, profile);
    const readiness: ReadinessStatus = evalReq.met
      ? 'ready'
      : evalReq.almostReady
        ? 'almost_ready'
        : 'upcoming';

    if (readiness === 'upcoming') continue;

    const readinessScore = readiness === 'ready' ? 22 : 6 - evalReq.totalSkillGap;
    const score = boss.impact + readinessScore + stageProximityBonus(boss.stage, stage);

    recs.push({
      id: `boss:${boss.id}`,
      targetId: boss.id,
      category: 'boss',
      title: kc > 0 ? `Continue ${boss.name} (${kc} KC)` : `Try ${boss.name}`,
      subtitle: `Tier ${boss.tier} Boss • ${boss.keyDrops.slice(0, 2).join(', ')}`,
      whyItMatters: boss.whyItMatters,
      modeAdvice: isIron ? boss.ironmanAdvice : boss.mainAdvice,
      intensity: 'active',
      readiness,
      missingSkills: evalReq.missingSkills,
      missingQuests: evalReq.missingQuests,
      missingDiaries: evalReq.missingDiaries,
      priorityScore: score,
      wikiUrl: getWikiUrl(boss.wikiTitle),
      canPin: true,
    });
  }

  // Filter & Sort
  let filtered = recs;
  if (filters?.category && filters.category !== 'all') {
    filtered = filtered.filter((r) => r.category === filters.category);
  }
  if (filters?.intensity && filters.intensity !== 'all') {
    filtered = filtered.filter((r) => r.intensity === filters.intensity);
  }
  if (filters?.readiness === 'ready') {
    filtered = filtered.filter((r) => r.readiness === 'ready' || r.readiness === 'in_progress');
  } else if (filters?.readiness === 'almost_ready') {
    filtered = filtered.filter((r) => r.readiness === 'almost_ready');
  }

  filtered.sort((a, b) => b.priorityScore - a.priorityScore);
  return filters?.limit ? filtered.slice(0, filters.limit) : filtered;
}

export interface DailyStatus {
  daily: DailyActivity;
  unlocked: boolean;
  missingText?: string;
}

export function getDailiesStatus(profile: AccountProfile): DailyStatus[] {
  return DAILIES.map((daily) => {
    const evalReq = evaluateRequirements(daily.requires, profile);
    if (evalReq.met) {
      return { daily, unlocked: true };
    }
    const parts: string[] = [];
    for (const ms of evalReq.missingSkills) {
      const label = SKILL_BY_NAME.get(ms.skill)?.label ?? ms.skill;
      parts.push(`${ms.required} ${label}`);
    }
    parts.push(...evalReq.missingQuests, ...evalReq.missingDiaries);
    return {
      daily,
      unlocked: false,
      missingText: `Requires ${parts.join(', ')}`,
    };
  });
}

export function isMilestoneCompleted(
  milestone: AccountMilestone,
  profile: AccountProfile,
): boolean {
  if (profile.completedMilestones.includes(milestone.id)) return true;
  if (
    typeof milestone.autoCompleteAtCaCount === 'number' &&
    (profile.combatAchievementCount ?? 0) >= milestone.autoCompleteAtCaCount
  ) {
    return true;
  }
  if (milestone.autoCompleteOnRequirements) {
    return evaluateRequirements(milestone.requires, profile).met;
  }
  return false;
}

/**
 * Recursively resolves all unmet quest, diary, and skill prerequisites for any pinned goal
 * (Quest, Diary, Boss, or Account Milestone) without cycles.
 */
export function resolveGoalPath(goalId: string, profile: AccountProfile): GoalPath | null {
  const questTarget = QUEST_BY_ID.get(goalId);
  const diaryTarget = DIARY_BY_ID.get(goalId);
  const bossTarget = BOSS_BY_ID.get(goalId);
  const milestoneTarget = MILESTONE_BY_ID.get(goalId);

  const target = questTarget ?? diaryTarget ?? bossTarget ?? milestoneTarget;
  if (!target) return null;

  const visitedQuests = new Set<string>();
  const orderedQuests: string[] = [];
  const highestSkills = new Map<SkillName, number>();

  function collectSkillReqs(skills?: Partial<Record<SkillName, number>>) {
    if (!skills) return;
    for (const [k, reqLevel] of Object.entries(skills)) {
      if (!reqLevel) continue;
      const skill = k as SkillName;
      highestSkills.set(skill, Math.max(highestSkills.get(skill) ?? 0, reqLevel));
    }
  }

  function walkQuest(qId: string) {
    if (visitedQuests.has(qId)) return;
    visitedQuests.add(qId);
    const q = QUEST_BY_ID.get(qId);
    if (!q) return;

    collectSkillReqs(q.requires.skills);
    for (const prereqId of q.requires.quests ?? []) {
      walkQuest(prereqId);
    }
    if (qId !== goalId) {
      orderedQuests.push(qId);
    }
  }

  collectSkillReqs(target.requires.skills);
  for (const prereqId of target.requires.quests ?? []) {
    walkQuest(prereqId);
  }

  const steps: GoalStep[] = [];

  // 1. Skill requirement steps
  const sortedSkills = Array.from(highestSkills.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  for (const [skill, required] of sortedSkills) {
    const current = profile.skills[skill]?.level ?? 1;
    const guide = SKILL_BY_NAME.get(skill);
    steps.push({
      id: `skill:${skill}`,
      type: 'skill',
      title: `${required} ${guide?.label ?? skill}`,
      detail: current >= required ? `Met (${current}/${required})` : `Currently ${current} (+${required - current} levels needed)`,
      completed: current >= required,
      wikiUrl: getWikiUrl(guide?.wikiTitle ?? skill),
    });
  }

  // 2. Prerequisite quests in dependency order
  for (const qId of orderedQuests) {
    const q = QUEST_BY_ID.get(qId);
    if (!q) continue;
    const status = profile.questStatuses[qId] ?? 0;
    steps.push({
      id: `quest:${qId}`,
      type: 'quest',
      title: q.title,
      detail: status === 2 ? 'Completed' : status === 1 ? 'In Progress' : 'Not Started',
      completed: status === 2,
      inProgress: status === 1,
      wikiUrl: getWikiUrl(q.wikiTitle),
    });
  }

  // 3. Final goal step
  const goalCompleted = questTarget
    ? profile.questStatuses[questTarget.id] === 2
    : diaryTarget
      ? profile.completedDiaries.includes(diaryTarget.id)
      : milestoneTarget
        ? isMilestoneCompleted(milestoneTarget, profile)
        : (profile.bossKcs[bossTarget!.womMetric] ?? 0) > 0;

  const goalInProgress = questTarget ? profile.questStatuses[questTarget.id] === 1 : false;

  const title = questTarget
    ? questTarget.title
    : diaryTarget
      ? diaryTarget.title
      : milestoneTarget
        ? milestoneTarget.title
        : bossTarget!.name;

  const wikiUrl = diaryTarget
    ? getWikiUrl(diaryTarget.wikiTitle, diaryTarget.wikiAnchor)
    : milestoneTarget
      ? getWikiUrl(milestoneTarget.wikiTitle, milestoneTarget.wikiAnchor)
      : getWikiUrl(target.wikiTitle);

  steps.push({
    id: `goal:${goalId}`,
    type: 'goal',
    title: `Complete ${title}`,
    detail: goalCompleted ? 'Completed!' : goalInProgress ? 'In Progress' : 'Final Milestone',
    completed: goalCompleted,
    inProgress: goalInProgress,
    wikiUrl,
  });

  const completedSteps = steps.filter((s) => s.completed).length;
  const totalSteps = steps.length;
  const percent = totalSteps === 0 ? 100 : Math.round((completedSteps / totalSteps) * 100);

  return {
    goalId,
    title,
    category: questTarget ? 'quest' : diaryTarget ? 'diary' : milestoneTarget ? 'milestone' : 'boss',
    wikiUrl,
    whyItMatters: target.whyItMatters,
    completedSteps,
    totalSteps,
    percent,
    steps,
  };
}

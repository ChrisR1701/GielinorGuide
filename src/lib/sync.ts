import { GEAR_ITEMS } from '../data/gear';
import { DIARIES, QUESTS } from '../data/quests';
import {
  SKILL_NAMES,
  type AccountMode,
  type AccountProfile,
  type DiaryRegion,
  type DiaryTier,
  type QuestStatus,
  type SkillMap,
  type SkillName,
} from '../types/osrs';
import { createBaseSkills, xpForLevel } from './combat';

const WIKISYNC_BASE = 'https://sync.runescape.wiki/runelite/player';
const WOM_BASE = 'https://api.wiseoldman.net/v2/players';

export interface WikiSyncPayload {
  username?: string;
  levels?: Record<string, number>;
  quests?: Record<string, number>;
  achievement_diaries?: Record<
    string,
    Record<string, { complete?: boolean; tasks?: boolean[] }>
  >;
  combat_achievements?: number[];
  collection_log?: number[];
  code?: string;
  error?: string;
}

export interface WomPlayerPayload {
  username?: string;
  displayName?: string;
  type?: string; // 'regular' | 'ironman' | 'hardcore' | 'ultimate' | 'unknown'
  latestSnapshot?: {
    data?: {
      skills?: Record<string, { level?: number; experience?: number }>;
      bosses?: Record<string, { kills?: number }>;
    };
  };
}

export interface SyncPatch {
  rsn: string;
  accountMode?: AccountMode;
  skills: SkillMap;
  questStatuses: Record<string, QuestStatus>;
  completedDiaries: string[];
  detectedGearIds: string[];
  bossKcs: Record<string, number>;
  combatAchievementCount?: number;
  wikiSyncOk: boolean;
  womOk: boolean;
  message: string;
}

/**
 * Normalizes a WikiSync payload into our domain structures.
 */
export function parseWikiSyncPayload(
  payload: WikiSyncPayload,
  existingSkills?: SkillMap,
): {
  skills: Partial<Record<SkillName, { level: number; xp: number }>>;
  questStatuses: Record<string, QuestStatus>;
  completedDiaries: string[];
  detectedGearIds: string[];
  combatAchievementCount?: number;
} {
  const skills: Partial<Record<SkillName, { level: number; xp: number }>> = {};

  if (payload.levels) {
    for (const [rawName, rawLevel] of Object.entries(payload.levels)) {
      const normalized = rawName.toLowerCase() as SkillName;
      if (SKILL_NAMES.includes(normalized) && typeof rawLevel === 'number' && rawLevel > 0) {
        const level = Math.max(1, Math.min(99, Math.floor(rawLevel)));
        const prevXp = existingSkills?.[normalized]?.xp ?? 0;
        const minXp = xpForLevel(level);
        skills[normalized] = { level, xp: Math.max(prevXp, minXp) };
      }
    }
  }

  const questStatuses: Record<string, QuestStatus> = {};
  if (payload.quests) {
    const lowerQuestLookup = new Map<string, number>();
    for (const [name, state] of Object.entries(payload.quests)) {
      lowerQuestLookup.set(name.toLowerCase(), state);
    }

    for (const quest of QUESTS) {
      const state =
        payload.quests[quest.wikiSyncName] ??
        lowerQuestLookup.get(quest.wikiSyncName.toLowerCase());
      if (state === 0 || state === 1 || state === 2) {
        questStatuses[quest.id] = state;
      }
    }
  }

  const completedDiaries: string[] = [];
  if (payload.achievement_diaries) {
    for (const diary of DIARIES) {
      const regionData = payload.achievement_diaries[diary.region as DiaryRegion];
      const tierData = regionData?.[diary.tier as DiaryTier];
      if (tierData?.complete) {
        completedDiaries.push(diary.id);
      }
    }
  }

  const detectedGearIds: string[] = [];
  if (Array.isArray(payload.collection_log) && payload.collection_log.length > 0) {
    const colLogSet = new Set(payload.collection_log);
    for (const item of GEAR_ITEMS) {
      if (item.collectionLogItemIds?.some((id) => colLogSet.has(id))) {
        detectedGearIds.push(item.id);
      }
    }
  }

  const combatAchievementCount = Array.isArray(payload.combat_achievements)
    ? payload.combat_achievements.length
    : undefined;

  return {
    skills,
    questStatuses,
    completedDiaries,
    detectedGearIds,
    combatAchievementCount,
  };
}

/**
 * Normalizes a Wise Old Man v2 player payload into account mode, skills, and Boss KC.
 */
export function parseWomPayload(payload: WomPlayerPayload): {
  displayName?: string;
  accountMode?: AccountMode;
  skills: Partial<Record<SkillName, { level: number; xp: number }>>;
  bossKcs: Record<string, number>;
} {
  let accountMode: AccountMode | undefined;
  const womType = payload.type?.toLowerCase();
  if (womType === 'ironman' || womType === 'hardcore' || womType === 'ultimate') {
    accountMode = 'ironman';
  } else if (womType === 'regular') {
    accountMode = 'main';
  }

  const skills: Partial<Record<SkillName, { level: number; xp: number }>> = {};
  const rawSkills = payload.latestSnapshot?.data?.skills ?? {};
  for (const skill of SKILL_NAMES) {
    const entry = rawSkills[skill];
    if (entry && typeof entry.level === 'number' && entry.level > 0) {
      const level = Math.max(1, Math.min(99, Math.floor(entry.level)));
      const xp =
        typeof entry.experience === 'number' && entry.experience >= 0
          ? entry.experience
          : xpForLevel(level);
      skills[skill] = { level, xp };
    }
  }

  const bossKcs: Record<string, number> = {};
  const rawBosses = payload.latestSnapshot?.data?.bosses ?? {};
  for (const [metric, entry] of Object.entries(rawBosses)) {
    if (entry && typeof entry.kills === 'number' && entry.kills >= 0) {
      bossKcs[metric] = entry.kills;
    }
  }

  return {
    displayName: payload.displayName ?? payload.username,
    accountMode,
    skills,
    bossKcs,
  };
}

async function fetchWikiSync(rsn: string): Promise<WikiSyncPayload | null> {
  const url = `${WIKISYNC_BASE}/${encodeURIComponent(rsn)}/STANDARD`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as WikiSyncPayload;
  if (data.code === 'NO_USER_DATA' || data.error) return null;
  return data;
}

async function fetchWom(rsn: string, forceRefresh = false): Promise<WomPlayerPayload | null> {
  const url = `${WOM_BASE}/${encodeURIComponent(rsn)}`;
  if (!forceRefresh) {
    const getRes = await fetch(url);
    if (getRes.ok) {
      const data = (await getRes.json()) as WomPlayerPayload;
      if (data.latestSnapshot?.data?.skills) return data;
    } else if (getRes.status !== 404) {
      return null;
    }
  }

  // Trigger a fresh lookup from Jagex Hiscores via WOM (no user setup required)
  const postRes = await fetch(url, { method: 'POST' });
  if (!postRes.ok) return null;
  return (await postRes.json()) as WomPlayerPayload;
}

/**
 * Dual-source client-side sync:
 * 1. RuneLite WikiSync (quests, achievement diaries, live levels, CAs, collection log)
 * 2. Wise Old Man v2 (exact XP, Boss KC, Main/Ironman detection, Hiscores fallback)
 */
export async function syncPlayerAccount(
  rawRsn: string,
  currentProfile: AccountProfile,
  options?: { forceWomRefresh?: boolean },
): Promise<SyncPatch> {
  const rsn = rawRsn.trim();
  if (!rsn) {
    throw new Error('Please enter an OSRS username (RSN) to sync.');
  }

  const [wikiResult, womResult] = await Promise.allSettled([
    fetchWikiSync(rsn),
    fetchWom(rsn, options?.forceWomRefresh ?? false),
  ]);

  const wikiData = wikiResult.status === 'fulfilled' ? wikiResult.value : null;
  const womData = womResult.status === 'fulfilled' ? womResult.value : null;

  if (!wikiData && !womData) {
    throw new Error(
      `Could not find "${rsn}" on RuneLite WikiSync or OSRS Hiscores (Wise Old Man). Double-check the RSN or edit your levels manually.`,
    );
  }

  const mergedSkills = createBaseSkills();
  for (const skill of SKILL_NAMES) {
    mergedSkills[skill] = { ...currentProfile.skills[skill] };
  }

  let accountMode: AccountMode | undefined;
  let bossKcs: Record<string, number> = { ...currentProfile.bossKcs };
  let resolvedName = rsn;

  if (womData) {
    const parsedWom = parseWomPayload(womData);
    if (parsedWom.displayName) resolvedName = parsedWom.displayName;
    if (parsedWom.accountMode) accountMode = parsedWom.accountMode;
    for (const [skill, val] of Object.entries(parsedWom.skills)) {
      if (val) mergedSkills[skill as SkillName] = val;
    }
    bossKcs = { ...bossKcs, ...parsedWom.bossKcs };
  }

  let questStatuses: Record<string, QuestStatus> = { ...currentProfile.questStatuses };
  let completedDiaries = [...currentProfile.completedDiaries];
  let detectedGearIds: string[] = [];
  let combatAchievementCount = currentProfile.combatAchievementCount;

  if (wikiData) {
    const parsedWiki = parseWikiSyncPayload(wikiData, mergedSkills);
    for (const [skill, val] of Object.entries(parsedWiki.skills)) {
      if (val) {
        const prev = mergedSkills[skill as SkillName];
        mergedSkills[skill as SkillName] = {
          level: Math.max(val.level, prev.level),
          xp: Math.max(val.xp, prev.xp),
        };
      }
    }
    questStatuses = { ...questStatuses, ...parsedWiki.questStatuses };
    const diarySet = new Set([...completedDiaries, ...parsedWiki.completedDiaries]);
    completedDiaries = Array.from(diarySet);
    detectedGearIds = parsedWiki.detectedGearIds;
    if (typeof parsedWiki.combatAchievementCount === 'number') {
      combatAchievementCount = parsedWiki.combatAchievementCount;
    }
  }

  const wikiSyncOk = Boolean(wikiData);
  const womOk = Boolean(womData);

  let message = '';
  if (wikiSyncOk && womOk) {
    message = 'Synced live quests, diaries, levels & Boss KC from WikiSync + Hiscores.';
  } else if (wikiSyncOk) {
    message = 'Synced live quests, diaries & levels from RuneLite WikiSync.';
  } else {
    message =
      'Synced skill levels & Boss KC from Hiscores. Enable the free "WikiSync" plugin in RuneLite to also auto-import quests & diaries!';
  }

  return {
    rsn: resolvedName,
    accountMode,
    skills: mergedSkills,
    questStatuses,
    completedDiaries,
    detectedGearIds,
    bossKcs,
    combatAchievementCount,
    wikiSyncOk,
    womOk,
    message,
  };
}

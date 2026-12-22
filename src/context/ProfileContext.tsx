import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { PROFILE_PRESETS } from '../data/presets';
import { createBaseSkills, xpForLevel } from '../lib/combat';
import { syncPlayerAccount } from '../lib/sync';
import type {
  AccountMode,
  AccountProfile,
  ActivityIntensity,
  CustomTask,
  QuestStatus,
  SkillName,
} from '../types/osrs';

const STORAGE_KEY = 'gielinor-guide:profile:v1';

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function hydrateProfile(parsed: Partial<AccountProfile>): AccountProfile {
  const base = PROFILE_PRESETS[0].create();
  return {
    ...base,
    ...parsed,
    skills: {
      ...createBaseSkills(),
      ...(parsed.skills ?? {}),
    },
    dailyCheckedAt: parsed.dailyCheckedAt ?? {},
    customTasks: parsed.customTasks ?? [],
    bossKcs: parsed.bossKcs ?? {},
    questStatuses: parsed.questStatuses ?? {},
    completedDiaries: parsed.completedDiaries ?? [],
    completedMilestones: parsed.completedMilestones ?? [],
    ownedGear: parsed.ownedGear ?? [],
  };
}

function loadInitialProfile(): AccountProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccountProfile>;
      if (parsed && parsed.skills && parsed.accountMode) {
        return hydrateProfile(parsed);
      }
    }
  } catch {
    // Ignore storage errors and fall back to preset
  }
  return PROFILE_PRESETS[1].create(); // Default to Early Ironman preview so the dashboard is immediately rich
}

interface ProfileContextValue {
  profile: AccountProfile;
  isSyncing: boolean;
  syncError: string | null;
  syncRsn: (rsn: string, forceWomRefresh?: boolean) => Promise<void>;
  setAccountMode: (mode: AccountMode) => void;
  setSkillLevel: (skill: SkillName, level: number) => void;
  cycleQuestStatus: (questId: string, nextStatus?: QuestStatus) => void;
  toggleDiary: (diaryId: string) => void;
  toggleMilestone: (milestoneId: string) => void;
  toggleGear: (gearId: string) => void;
  setBossKc: (womMetric: string, kc: number) => void;
  setPinnedGoal: (goalId: string | undefined) => void;
  toggleDailyDone: (dailyId: string) => void;
  isDailyDoneToday: (dailyId: string) => boolean;
  addCustomTask: (title: string, intensity: ActivityIntensity, wikiTitle?: string) => void;
  toggleCustomTask: (taskId: string) => void;
  deleteCustomTask: (taskId: string) => void;
  applyPreset: (presetId: string) => void;
  importProfileJson: (rawJson: string) => { ok: boolean; error?: string };
  exportProfileJson: () => string;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AccountProfile>(loadInitialProfile);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  const syncRsn = async (rsn: string, forceWomRefresh = false) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const patch = await syncPlayerAccount(rsn, profile, { forceWomRefresh });
      setProfile((prev) => {
        const gearSet = new Set([...prev.ownedGear, ...patch.detectedGearIds]);
        return {
          ...prev,
          rsn: patch.rsn,
          accountMode: patch.accountMode ?? prev.accountMode,
          skills: patch.skills,
          questStatuses: patch.questStatuses,
          completedDiaries: patch.completedDiaries,
          ownedGear: Array.from(gearSet),
          bossKcs: patch.bossKcs,
          combatAchievementCount: patch.combatAchievementCount,
          syncStatus: {
            wikiSync: patch.wikiSyncOk,
            wom: patch.womOk,
            lastSyncedAt: new Date().toISOString(),
            message: patch.message,
          },
        };
      });
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setIsSyncing(false);
    }
  };

  const setAccountMode = (accountMode: AccountMode) => {
    setProfile((prev) => ({ ...prev, accountMode }));
  };

  const setSkillLevel = (skill: SkillName, rawLevel: number) => {
    const level = Math.max(1, Math.min(99, Math.floor(rawLevel) || 1));
    setProfile((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [skill]: { level, xp: xpForLevel(level) },
      },
    }));
  };

  const cycleQuestStatus = (questId: string, explicitStatus?: QuestStatus) => {
    setProfile((prev) => {
      const current = prev.questStatuses[questId] ?? 0;
      const next: QuestStatus =
        explicitStatus !== undefined
          ? explicitStatus
          : current === 0
            ? 2
            : current === 2
              ? 1
              : 0;
      return {
        ...prev,
        questStatuses: { ...prev.questStatuses, [questId]: next },
      };
    });
  };

  const toggleDiary = (diaryId: string) => {
    setProfile((prev) => {
      const exists = prev.completedDiaries.includes(diaryId);
      return {
        ...prev,
        completedDiaries: exists
          ? prev.completedDiaries.filter((id) => id !== diaryId)
          : [...prev.completedDiaries, diaryId],
      };
    });
  };

  const toggleMilestone = (milestoneId: string) => {
    setProfile((prev) => {
      const exists = prev.completedMilestones.includes(milestoneId);
      return {
        ...prev,
        completedMilestones: exists
          ? prev.completedMilestones.filter((id) => id !== milestoneId)
          : [...prev.completedMilestones, milestoneId],
      };
    });
  };

  const toggleGear = (gearId: string) => {
    setProfile((prev) => {
      const exists = prev.ownedGear.includes(gearId);
      return {
        ...prev,
        ownedGear: exists
          ? prev.ownedGear.filter((id) => id !== gearId)
          : [...prev.ownedGear, gearId],
      };
    });
  };

  const setBossKc = (womMetric: string, kc: number) => {
    const safeKc = Math.max(0, Math.floor(kc) || 0);
    setProfile((prev) => ({
      ...prev,
      bossKcs: { ...prev.bossKcs, [womMetric]: safeKc },
    }));
  };

  const setPinnedGoal = (pinnedGoalId: string | undefined) => {
    setProfile((prev) => ({ ...prev, pinnedGoalId }));
  };

  const isDailyDoneToday = (dailyId: string) => {
    return profile.dailyCheckedAt[dailyId] === getTodayIsoDate();
  };

  const toggleDailyDone = (dailyId: string) => {
    const today = getTodayIsoDate();
    setProfile((prev) => {
      const next = { ...prev.dailyCheckedAt };
      if (next[dailyId] === today) {
        delete next[dailyId];
      } else {
        next[dailyId] = today;
      }
      return { ...prev, dailyCheckedAt: next };
    });
  };

  const addCustomTask = (title: string, intensity: ActivityIntensity, wikiTitle?: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const task: CustomTask = {
      id: `custom-${Date.now()}`,
      title: trimmed,
      wikiTitle: wikiTitle?.trim() || undefined,
      intensity,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setProfile((prev) => ({ ...prev, customTasks: [task, ...prev.customTasks] }));
  };

  const toggleCustomTask = (taskId: string) => {
    setProfile((prev) => ({
      ...prev,
      customTasks: prev.customTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      ),
    }));
  };

  const deleteCustomTask = (taskId: string) => {
    setProfile((prev) => ({
      ...prev,
      customTasks: prev.customTasks.filter((t) => t.id !== taskId),
    }));
  };

  const applyPreset = (presetId: string) => {
    const preset = PROFILE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSyncError(null);
    setProfile(preset.create());
  };

  const importProfileJson = (rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<AccountProfile>;
      if (!parsed || typeof parsed !== 'object' || !parsed.skills) {
        return { ok: false, error: 'Invalid GielinorGuide profile JSON.' };
      }
      setProfile(hydrateProfile(parsed));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON. Check the file contents.' };
    }
  };

  const exportProfileJson = () => JSON.stringify(profile, null, 2);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        isSyncing,
        syncError,
        syncRsn,
        setAccountMode,
        setSkillLevel,
        cycleQuestStatus,
        toggleDiary,
        toggleMilestone,
        toggleGear,
        setBossKc,
        setPinnedGoal,
        toggleDailyDone,
        isDailyDoneToday,
        addCustomTask,
        toggleCustomTask,
        deleteCustomTask,
        applyPreset,
        importProfileJson,
        exportProfileJson,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}

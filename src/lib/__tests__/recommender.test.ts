import { describe, expect, it } from 'vitest';
import { PROFILE_PRESETS } from '../../data/presets';
import {
  calculateAccountStage,
  getDailiesStatus,
  getRecommendations,
  resolveGoalPath,
} from '../recommender';

describe('OSRS progression recommendation engine', () => {
  it('classifies fresh account as early game and recommends Waterfall Quest', () => {
    const fresh = PROFILE_PRESETS[0].create();
    expect(calculateAccountStage(fresh)).toBe('early');

    const recs = getRecommendations(fresh, { category: 'quest' });
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.some((r) => r.targetId === 'waterfall-quest' && r.readiness === 'ready')).toBe(true);
  });

  it('prioritizes in-progress quests from WikiSync and respects AFK vs Active filter', () => {
    const iron = PROFILE_PRESETS[1].create();
    const questRecs = getRecommendations(iron, { category: 'quest' });
    const fairytale = questRecs.find((r) => r.targetId === 'fairytale-ii');
    expect(fairytale?.readiness).toBe('in_progress');

    const afkRecs = getRecommendations(iron, { intensity: 'afk' });
    expect(afkRecs.length).toBeGreaterThan(0);
    expect(afkRecs.every((r) => r.intensity === 'afk')).toBe(true);
  });

  it('adapts gear/quest advice between Main and Ironman modes', () => {
    const main = PROFILE_PRESETS[2].create();
    const asIron = { ...main, accountMode: 'ironman' as const };

    const mainGear = getRecommendations(main, { category: 'gear' });
    const ironGear = getRecommendations(asIron, { category: 'gear' });

    const mainSample = mainGear[0];
    const ironMatch = ironGear.find((g) => g.targetId === mainSample.targetId);
    expect(mainSample).toBeDefined();
    expect(ironMatch).toBeDefined();
    expect(mainSample.modeAdvice).not.toBe(ironMatch?.modeAdvice);
  });

  it('unlocks dailies accurately based on synced quests and diaries', () => {
    const fresh = PROFILE_PRESETS[0].create();
    const freshBirdhouses = getDailiesStatus(fresh).find((d) => d.daily.id === 'birdhouse-runs');
    expect(freshBirdhouses?.unlocked).toBe(false);

    const iron = PROFILE_PRESETS[1].create();
    const ironBirdhouses = getDailiesStatus(iron).find((d) => d.daily.id === 'birdhouse-runs');
    expect(ironBirdhouses?.unlocked).toBe(true);
  });

  it('resolves multi-level prerequisite DAG for Song of the Elves without cycles', () => {
    const iron = PROFILE_PRESETS[1].create();
    const path = resolveGoalPath('song-of-the-elves', iron);
    expect(path).not.toBeNull();
    expect(path!.steps.some((s) => s.id === 'quest:underground-pass')).toBe(true);
    expect(path!.steps.some((s) => s.id === 'skill:agility')).toBe(true);
    expect(path!.percent).toBeGreaterThanOrEqual(0);
    expect(path!.percent).toBeLessThanOrEqual(100);
  });
});

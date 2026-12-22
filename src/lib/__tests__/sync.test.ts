import { describe, expect, it } from 'vitest';
import { parseWikiSyncPayload, parseWomPayload } from '../sync';

describe('RuneLite WikiSync & Wise Old Man parsers', () => {
  it('parses WikiSync levels, quest statuses, achievement diaries, CAs, and collection log gear', () => {
    const parsed = parseWikiSyncPayload({
      username: 'TestIron',
      levels: {
        Attack: 75,
        Slayer: 69,
        Agility: 70,
        Sailing: 52,
      },
      quests: {
        'Waterfall Quest': 2,
        'Fairytale II - Cure a Queen': 1,
        'Song of the Elves': 0,
      },
      achievement_diaries: {
        Ardougne: { Easy: { complete: true } },
        Morytania: { Hard: { complete: true }, Elite: { complete: false } },
      },
      combat_achievements: [1, 2, 3, 4, 5],
      collection_log: [6570, 12954], // Fire cape + Dragon defender
    });

    expect(parsed.skills.attack?.level).toBe(75);
    expect(parsed.skills.slayer?.level).toBe(69);
    expect(parsed.skills.sailing?.level).toBe(52);
    expect(parsed.questStatuses['waterfall-quest']).toBe(2);
    expect(parsed.questStatuses['fairytale-ii']).toBe(1);
    expect(parsed.questStatuses['song-of-the-elves']).toBe(0);
    expect(parsed.completedDiaries).toContain('ardougne-easy');
    expect(parsed.completedDiaries).toContain('morytania-hard');
    expect(parsed.combatAchievementCount).toBe(5);
    expect(parsed.detectedGearIds).toContain('fire-cape');
    expect(parsed.detectedGearIds).toContain('dragon-defender');
  });

  it('parses Wise Old Man account type, skills, and Boss KC', () => {
    const parsed = parseWomPayload({
      displayName: 'ZezimaIron',
      type: 'hardcore',
      latestSnapshot: {
        data: {
          skills: {
            attack: { level: 80, experience: 2_000_000 },
            runecraft: { level: -1, experience: -1 }, // Unranked should be skipped
          },
          bosses: {
            vorkath: { kills: 55 },
            barrows_chests: { kills: 120 },
            zulrah: { kills: -1 },
          },
        },
      },
    });

    expect(parsed.accountMode).toBe('ironman');
    expect(parsed.skills.attack?.level).toBe(80);
    expect(parsed.skills.runecraft).toBeUndefined();
    expect(parsed.bossKcs.vorkath).toBe(55);
    expect(parsed.bossKcs.barrows_chests).toBe(120);
    expect(parsed.bossKcs.zulrah).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import { BOSSES } from '../bosses';
import { DAILIES } from '../dailies';
import { GEAR_ITEMS } from '../gear';
import { DIARIES, QUESTS } from '../quests';
import { SKILL_GUIDES } from '../skills';
import { SKILL_NAMES, type Requirement } from '../../types/osrs';

const VALID_SKILLS = new Set<string>(SKILL_NAMES);
const QUEST_IDS = new Set(QUESTS.map((q) => q.id));
const DIARY_IDS = new Set(DIARIES.map((d) => d.id));

function assertValidRequirement(req: Requirement, label: string) {
  if (req.skills) {
    for (const [skill, level] of Object.entries(req.skills)) {
      expect(VALID_SKILLS.has(skill), `${label}: invalid skill "${skill}"`).toBe(true);
      expect(level, `${label}: invalid level for "${skill}"`).toBeGreaterThanOrEqual(1);
      expect(level, `${label}: level > 99 for "${skill}"`).toBeLessThanOrEqual(99);
    }
  }
  for (const qId of req.quests ?? []) {
    expect(QUEST_IDS.has(qId), `${label}: unknown quest prerequisite "${qId}"`).toBe(true);
  }
  for (const dId of req.diaries ?? []) {
    expect(DIARY_IDS.has(dId), `${label}: unknown diary prerequisite "${dId}"`).toBe(true);
  }
}

describe('OSRS progression dataset integrity', () => {
  it('covers all 23 OSRS skills with unique entries and valid wikiTitles', () => {
    expect(SKILL_GUIDES).toHaveLength(23);
    const seen = new Set<string>();
    for (const guide of SKILL_GUIDES) {
      expect(seen.has(guide.skill)).toBe(false);
      seen.add(guide.skill);
      expect(guide.wikiTitle.trim().length).toBeGreaterThan(0);
      expect(guide.brackets.length).toBeGreaterThan(0);
      for (const b of guide.brackets) {
        expect(b.wikiTitle.trim().length).toBeGreaterThan(0);
        expect(b.minLevel).toBeLessThanOrEqual(b.maxLevel);
      }
      for (const skip of guide.questSkips) {
        expect(QUEST_IDS.has(skip.questId), `Unknown quest skip ${skip.questId}`).toBe(true);
      }
    }
  });

  it('has unique IDs, non-empty wikiTitles, and valid prerequisites across quests, diaries, gear, bosses, and dailies', () => {
    const checkUnique = (items: Array<{ id: string; wikiTitle: string }>, kind: string) => {
      const ids = new Set<string>();
      for (const item of items) {
        expect(ids.has(item.id), `Duplicate ${kind} id "${item.id}"`).toBe(false);
        ids.add(item.id);
        expect(item.wikiTitle.trim().length, `Empty wikiTitle in ${kind} "${item.id}"`).toBeGreaterThan(0);
      }
    };

    checkUnique(QUESTS, 'quest');
    checkUnique(DIARIES, 'diary');
    checkUnique(GEAR_ITEMS, 'gear');
    checkUnique(BOSSES, 'boss');
    checkUnique(DAILIES, 'daily');

    for (const q of QUESTS) assertValidRequirement(q.requires, `quest:${q.id}`);
    for (const d of DIARIES) assertValidRequirement(d.requires, `diary:${d.id}`);
    for (const g of GEAR_ITEMS) assertValidRequirement(g.requires, `gear:${g.id}`);
    for (const b of BOSSES) assertValidRequirement(b.requires, `boss:${b.id}`);
    for (const daily of DAILIES) assertValidRequirement(daily.requires, `daily:${daily.id}`);
  });

  it('has an acyclic quest prerequisite graph', () => {
    const questMap = new Map(QUESTS.map((q) => [q.id, q]));
    const visiting = new Set<string>();
    const visited = new Set<string>();

    function dfs(id: string) {
      expect(visiting.has(id), `Circular quest prerequisite detected at "${id}"`).toBe(false);
      if (visited.has(id)) return;
      visiting.add(id);
      for (const prereq of questMap.get(id)?.requires.quests ?? []) {
        dfs(prereq);
      }
      visiting.delete(id);
      visited.add(id);
    }

    for (const q of QUESTS) dfs(q.id);
  });
});

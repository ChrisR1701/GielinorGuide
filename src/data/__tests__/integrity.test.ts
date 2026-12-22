import { describe, expect, it } from 'vitest';
import { BOSSES } from '../bosses';
import { DAILIES } from '../dailies';
import { GEAR_ITEMS } from '../gear';
import {
  computeFocusedTreeLayout,
  computeUpgradeTreeLayout,
  computeZoomLodVisibleIds,
  getAncestorTrail,
  UPGRADE_BRANCHES,
  UPGRADE_TREE_NODES,
} from '../journey';
import { ACCOUNT_MILESTONES } from '../milestones';
import { DIARIES, QUESTS } from '../quests';
import { SKILL_GUIDES } from '../skills';
import { SKILL_NAMES, type Requirement } from '../../types/osrs';

const VALID_SKILLS = new Set<string>(SKILL_NAMES);
const QUEST_IDS = new Set(QUESTS.map((q) => q.id));
const DIARY_IDS = new Set(DIARIES.map((d) => d.id));
const GEAR_IDS = new Set(GEAR_ITEMS.map((g) => g.id));
const BOSS_IDS = new Set(BOSSES.map((b) => b.id));
const MILESTONE_IDS = new Set(ACCOUNT_MILESTONES.map((m) => m.id));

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
  it('covers all 24 OSRS skills (including Sailing) with unique entries and valid wikiTitles', () => {
    expect(SKILL_GUIDES).toHaveLength(24);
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

  it('has unique IDs, non-empty wikiTitles, and valid prerequisites across quests, diaries, milestones, gear, bosses, and dailies', () => {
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
    checkUnique(ACCOUNT_MILESTONES, 'milestone');
    checkUnique(GEAR_ITEMS, 'gear');
    checkUnique(BOSSES, 'boss');
    checkUnique(DAILIES, 'daily');

    for (const q of QUESTS) assertValidRequirement(q.requires, `quest:${q.id}`);
    for (const d of DIARIES) assertValidRequirement(d.requires, `diary:${d.id}`);
    for (const m of ACCOUNT_MILESTONES) assertValidRequirement(m.requires, `milestone:${m.id}`);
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

  it('has a valid, single-root, non-overlapping branching Upgrade Tree referencing only Wiki-verified items', () => {
    const nodeIds = new Set<string>();
    let rootCount = 0;

    for (const node of UPGRADE_TREE_NODES) {
      expect(nodeIds.has(node.id), `Duplicate upgrade tree node "${node.id}"`).toBe(false);
      nodeIds.add(node.id);
      if (node.parentId === null) rootCount++;

      if (node.kind === 'quest') expect(QUEST_IDS.has(node.refId), `Missing quest ${node.refId}`).toBe(true);
      if (node.kind === 'diary') expect(DIARY_IDS.has(node.refId), `Missing diary ${node.refId}`).toBe(true);
      if (node.kind === 'milestone') expect(MILESTONE_IDS.has(node.refId), `Missing milestone ${node.refId}`).toBe(true);
      if (node.kind === 'gear') expect(GEAR_IDS.has(node.refId), `Missing gear ${node.refId}`).toBe(true);
      if (node.kind === 'boss') expect(BOSS_IDS.has(node.refId), `Missing boss ${node.refId}`).toBe(true);
    }

    expect(rootCount).toBe(1);

    for (const node of UPGRADE_TREE_NODES) {
      if (node.parentId !== null) {
        expect(nodeIds.has(node.parentId), `Unknown parentId "${node.parentId}" on "${node.id}"`).toBe(true);
      }
      for (const link of node.crossLinks ?? []) {
        expect(nodeIds.has(link), `Unknown crossLink "${link}" on "${node.id}"`).toBe(true);
      }
    }

    // Verify full expanded layout places every node cleanly with zero overlaps
    const layout = computeUpgradeTreeLayout(new Set());
    expect(layout.nodes).toHaveLength(UPGRADE_TREE_NODES.length);

    const pad = 12;
    for (let i = 0; i < layout.nodes.length; i++) {
      const a = layout.nodes[i];
      for (let j = i + 1; j < layout.nodes.length; j++) {
        const b = layout.nodes[j];
        const overlapsX = a.x < b.x + layout.nodeW + pad && a.x + layout.nodeW + pad > b.x;
        const overlapsY = a.y < b.y + layout.nodeH + pad && a.y + layout.nodeH + pad > b.y;
        expect(overlapsX && overlapsY, `Nodes "${a.node.id}" and "${b.node.id}" overlap`).toBe(false);
      }
    }
  });

  it('computes clean, non-overlapping Focus Windows (parent + 1 or 2 levels) and ancestor trails', () => {
    const trail = getAncestorTrail('monkey-madness-ii');
    expect(trail[0].id).toBe('lumbridge-spawn');
    expect(trail[trail.length - 1].id).toBe('monkey-madness-ii');

    for (const branch of UPGRADE_BRANCHES) {
      for (const depth of [1, 2, 'all'] as const) {
        const focused = computeFocusedTreeLayout(branch.rootNodeId, depth);
        expect(focused.focusRoleById.get(branch.rootNodeId)).toBe('focus');
        expect(focused.focusRoleById.get('lumbridge-spawn')).toBe('parent');

        // Unrelated branch roots must be excluded from the focused layout
        for (const other of UPGRADE_BRANCHES) {
          if (other.id !== branch.id) {
            expect(focused.focusRoleById.has(other.rootNodeId)).toBe(false);
          }
        }

        // Depth 1 must show strictly fewer or equal nodes than Depth 2
        if (depth === 1) {
          const d2 = computeFocusedTreeLayout(branch.rootNodeId, 2);
          expect(focused.nodes.length).toBeLessThanOrEqual(d2.nodes.length);
        }

        // Zero pairwise overlaps inside the focused window
        const pad = 10;
        for (let i = 0; i < focused.nodes.length; i++) {
          const a = focused.nodes[i];
          for (let j = i + 1; j < focused.nodes.length; j++) {
            const b = focused.nodes[j];
            const ox = a.x < b.x + focused.nodeW + pad && a.x + focused.nodeW + pad > b.x;
            const oy = a.y < b.y + focused.nodeH + pad && a.y + focused.nodeH + pad > b.y;
            expect(
              ox && oy,
              `Focused(${branch.rootNodeId}, ${depth}): "${a.node.id}" overlaps "${b.node.id}"`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it('declutters Overview by Zoom Level-of-Detail while preserving a connected tree', () => {
    const full = computeUpgradeTreeLayout(new Set());
    const completed = new Set(['lumbridge-spawn', 'waterfall-quest']);
    const frontier = new Set(['tree-gnome-village', 'priest-in-peril']);

    const macroVisible = computeZoomLodVisibleIds(full, 0.32, completed, frontier);
    const midVisible = computeZoomLodVisibleIds(full, 0.58, completed, frontier);
    const detailVisible = computeZoomLodVisibleIds(full, 0.85, completed, frontier);

    expect(macroVisible.size).toBeLessThan(midVisible.size);
    expect(midVisible.size).toBeLessThan(detailVisible.size);
    expect(detailVisible.size).toBe(full.nodes.length);

    // Every visible node (except root) must also have its parent visible (no floating orphans)
    const parentById = new Map(UPGRADE_TREE_NODES.map((n) => [n.id, n.parentId]));
    for (const set of [macroVisible, midVisible]) {
      expect(set.has('lumbridge-spawn')).toBe(true);
      for (const id of set) {
        const p = parentById.get(id);
        if (p) {
          expect(set.has(p), `Orphaned node "${id}" missing parent "${p}"`).toBe(true);
        }
      }
    }
  });
});


import { describe, expect, it } from 'vitest';
import { BOSSES } from '../bosses';
import { DAILIES } from '../dailies';
import { GEAR_ITEMS } from '../gear';
import {
  computeBranchTreeLayout,
  computeStageTreeLayout,
  computeUpgradeTreeLayout,
  getAncestorTrail,
  getNodeProgressionStage,
  NODE_PROGRESSION_STAGE,
  PROGRESSION_STAGES,
  STAGE_INDEX_BY_ID,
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

  it('computes clean, non-overlapping per-branch trees covering 100% of non-root unlocks', () => {
    const trail = getAncestorTrail('monkey-madness-ii');
    expect(trail[0].id).toBe('lumbridge-spawn');
    expect(trail[trail.length - 1].id).toBe('monkey-madness-ii');

    const coveredIds = new Set<string>();
    for (const branch of UPGRADE_BRANCHES) {
      const layout = computeBranchTreeLayout(branch.id, new Set());
      expect(layout.nodes.length).toBeGreaterThanOrEqual(10);
      expect(layout.nodes.some((p) => p.node.id === branch.rootNodeId)).toBe(true);

      for (const p of layout.nodes) {
        expect(p.node.branch).toBe(branch.id);
        expect(coveredIds.has(p.node.id), `Duplicate node "${p.node.id}" across branches`).toBe(false);
        coveredIds.add(p.node.id);
      }

      // Zero pairwise overlaps inside each branch layout
      const pad = 12;
      for (let i = 0; i < layout.nodes.length; i++) {
        const a = layout.nodes[i];
        for (let j = i + 1; j < layout.nodes.length; j++) {
          const b = layout.nodes[j];
          const ox = a.x < b.x + layout.nodeW + pad && a.x + layout.nodeW + pad > b.x;
          const oy = a.y < b.y + layout.nodeH + pad && a.y + layout.nodeH + pad > b.y;
          expect(
            ox && oy,
            `Branch "${branch.id}": "${a.node.id}" overlaps "${b.node.id}"`,
          ).toBe(false);
        }
      }
    }

    // All non-root nodes across the entire progression dataset are represented across the 6 branches
    const totalNonRoot = UPGRADE_TREE_NODES.filter((n) => n.parentId !== null).length;
    expect(coveredIds.size).toBe(totalNonRoot);
  });

  it('maps every unlock monotonically into the 6 Progression Stages with zero overlaps per stage tree', () => {
    // Every node must have an explicit stage assignment and never depend on a parent from a later stage
    for (const node of UPGRADE_TREE_NODES) {
      expect(
        NODE_PROGRESSION_STAGE[node.id],
        `Node "${node.id}" missing explicit NODE_PROGRESSION_STAGE entry`,
      ).toBeDefined();

      if (node.parentId) {
        const parentIdx = STAGE_INDEX_BY_ID.get(getNodeProgressionStage(node.parentId))!;
        const childIdx = STAGE_INDEX_BY_ID.get(getNodeProgressionStage(node.id))!;
        expect(
          parentIdx <= childIdx,
          `Monotonic stage violation: "${node.id}" (stage ${childIdx}) has parent "${node.parentId}" in later stage ${parentIdx}`,
        ).toBe(true);
      }
    }

    const coveredIds = new Set<string>();
    for (const stage of PROGRESSION_STAGES) {
      const layout = computeStageTreeLayout(stage.id, new Set());
      expect(layout.nodes.length).toBeGreaterThanOrEqual(12);

      for (const p of layout.nodes) {
        expect(coveredIds.has(p.node.id), `Duplicate node "${p.node.id}" across stages`).toBe(false);
        coveredIds.add(p.node.id);
      }

      // Zero pairwise overlaps inside each stage tree
      const pad = 12;
      for (let i = 0; i < layout.nodes.length; i++) {
        const a = layout.nodes[i];
        for (let j = i + 1; j < layout.nodes.length; j++) {
          const b = layout.nodes[j];
          const ox = a.x < b.x + layout.nodeW + pad && a.x + layout.nodeW + pad > b.x;
          const oy = a.y < b.y + layout.nodeH + pad && a.y + layout.nodeH + pad > b.y;
          expect(
            ox && oy,
            `Stage "${stage.id}": "${a.node.id}" overlaps "${b.node.id}"`,
          ).toBe(false);
        }
      }
    }

    expect(coveredIds.size).toBe(UPGRADE_TREE_NODES.length);
  });
});




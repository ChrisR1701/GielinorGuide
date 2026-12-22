import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { Progress } from '@skeletonlabs/skeleton-react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  ExternalLink,
  Focus,
  GitFork,
  Layers,
  Maximize2,
  Minus,
  Pin,
  Plus,
  Scan,
  ScrollText,
  Shield,
  Skull,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { BOSSES } from '../data/bosses';
import { GEAR_ITEMS } from '../data/gear';
import {
  computeBranchTreeLayout,
  UPGRADE_BRANCHES,
  UPGRADE_TREE_NODES,
  type BranchTreeLayout,
  type JourneyNodeKind,
  type PositionedTreeNode,
  type UpgradeBranchId,
  type UpgradeTreeNodeDef,
} from '../data/journey';
import { ACCOUNT_MILESTONES } from '../data/milestones';
import { DIARIES, QUESTS } from '../data/quests';
import { evaluateRequirements, isMilestoneCompleted } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';
import type { AccountProfile, MissingSkill } from '../types/osrs';

type ActiveBranchView = 'overview' | Exclude<UpgradeBranchId, 'root'>;

const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
const DIARY_BY_ID = new Map(DIARIES.map((d) => [d.id, d]));
const GEAR_BY_ID = new Map(GEAR_ITEMS.map((g) => [g.id, g]));
const BOSS_BY_ID = new Map(BOSSES.map((b) => [b.id, b]));
const MILESTONE_BY_ID = new Map(ACCOUNT_MILESTONES.map((m) => [m.id, m]));
const TREE_NODE_BY_ID = new Map(UPGRADE_TREE_NODES.map((n) => [n.id, n]));
const BRANCH_ACCENT = new Map<UpgradeBranchId, string>(
  UPGRADE_BRANCHES.map((b) => [b.id, b.accent]),
);
const CHILDREN_BY_ID = new Map<string, UpgradeTreeNodeDef[]>();
for (const n of UPGRADE_TREE_NODES) {
  if (n.parentId) {
    const list = CHILDREN_BY_ID.get(n.parentId) ?? [];
    list.push(n);
    CHILDREN_BY_ID.set(n.parentId, list);
  }
}

type NodeVisualState = 'completed' | 'in_progress' | 'unlockable' | 'almost_ready' | 'locked';

interface ResolvedTreeNodeMeta {
  pos: PositionedTreeNode;
  node: UpgradeTreeNodeDef;
  title: string;
  whyItMatters: string;
  advice: string;
  wikiUrl: string;
  state: NodeVisualState;
  missingSkills: MissingSkill[];
  missingQuests: string[];
  missingDiaries: string[];
  canPin: boolean;
  kc?: number;
}

function isNodeCompleted(node: UpgradeTreeNodeDef, profile: AccountProfile): boolean {
  if (node.kind === 'quest') return profile.questStatuses[node.refId] === 2;
  if (node.kind === 'diary') return profile.completedDiaries.includes(node.refId);
  if (node.kind === 'milestone') {
    const m = MILESTONE_BY_ID.get(node.refId);
    return m ? isMilestoneCompleted(m, profile) : false;
  }
  if (node.kind === 'gear') return profile.ownedGear.includes(node.refId);
  const b = BOSS_BY_ID.get(node.refId);
  return b ? (profile.bossKcs[b.womMetric] ?? 0) > 0 : false;
}

function resolveTreeNodeMeta(
  pos: PositionedTreeNode,
  profile: AccountProfile,
  completedSet: Set<string>,
): ResolvedTreeNodeMeta {
  const { node } = pos;
  const isIron = profile.accountMode === 'ironman';
  const parentDone = node.parentId === null || completedSet.has(node.parentId);

  if (node.kind === 'quest') {
    const q = QUEST_BY_ID.get(node.refId)!;
    const status = profile.questStatuses[q.id] ?? 0;
    const req = evaluateRequirements(q.requires, profile);
    const state: NodeVisualState =
      status === 2
        ? 'completed'
        : status === 1
          ? 'in_progress'
          : parentDone && req.met
            ? 'unlockable'
            : parentDone && req.almostReady
              ? 'almost_ready'
              : 'locked';
    return {
      pos,
      node,
      title: q.title,
      whyItMatters: q.whyItMatters,
      advice: isIron ? q.ironmanAdvice : q.mainAdvice,
      wikiUrl: getWikiUrl(q.wikiTitle),
      state,
      missingSkills: req.missingSkills,
      missingQuests: req.missingQuests,
      missingDiaries: req.missingDiaries,
      canPin: true,
    };
  }

  if (node.kind === 'diary') {
    const d = DIARY_BY_ID.get(node.refId)!;
    const done = profile.completedDiaries.includes(d.id);
    const req = evaluateRequirements(d.requires, profile);
    const state: NodeVisualState = done
      ? 'completed'
      : parentDone && req.met
        ? 'unlockable'
        : parentDone && req.almostReady
          ? 'almost_ready'
          : 'locked';
    return {
      pos,
      node,
      title: d.title,
      whyItMatters: d.whyItMatters,
      advice: isIron ? d.ironmanAdvice : d.mainAdvice,
      wikiUrl: getWikiUrl(d.wikiTitle, d.wikiAnchor),
      state,
      missingSkills: req.missingSkills,
      missingQuests: req.missingQuests,
      missingDiaries: req.missingDiaries,
      canPin: true,
    };
  }

  if (node.kind === 'milestone') {
    const m = MILESTONE_BY_ID.get(node.refId)!;
    const done = isMilestoneCompleted(m, profile);
    const req = evaluateRequirements(m.requires, profile);
    const state: NodeVisualState = done
      ? 'completed'
      : parentDone && req.met
        ? 'unlockable'
        : parentDone && req.almostReady
          ? 'almost_ready'
          : 'locked';
    return {
      pos,
      node,
      title: m.title,
      whyItMatters: m.whyItMatters,
      advice: isIron ? m.ironmanAdvice : m.mainAdvice,
      wikiUrl: getWikiUrl(m.wikiTitle, m.wikiAnchor),
      state,
      missingSkills: req.missingSkills,
      missingQuests: req.missingQuests,
      missingDiaries: req.missingDiaries,
      canPin: node.parentId !== null,
    };
  }

  if (node.kind === 'gear') {
    const g = GEAR_BY_ID.get(node.refId)!;
    const owned = profile.ownedGear.includes(g.id);
    const req = evaluateRequirements(g.requires, profile);
    const state: NodeVisualState = owned
      ? 'completed'
      : parentDone && req.met
        ? 'unlockable'
        : parentDone && req.almostReady
          ? 'almost_ready'
          : 'locked';
    return {
      pos,
      node,
      title: g.name,
      whyItMatters: g.whyItMatters,
      advice: isIron ? g.ironmanSource : g.mainSource,
      wikiUrl: getWikiUrl(g.wikiTitle),
      state,
      missingSkills: req.missingSkills,
      missingQuests: req.missingQuests,
      missingDiaries: req.missingDiaries,
      canPin: false,
    };
  }

  const b = BOSS_BY_ID.get(node.refId)!;
  const kc = profile.bossKcs[b.womMetric] ?? 0;
  const req = evaluateRequirements(b.requires, profile);
  const state: NodeVisualState =
    kc > 0
      ? 'completed'
      : parentDone && req.met
        ? 'unlockable'
        : parentDone && req.almostReady
          ? 'almost_ready'
          : 'locked';
  return {
    pos,
    node,
    title: b.name,
    whyItMatters: b.whyItMatters,
    advice: isIron ? b.ironmanAdvice : b.mainAdvice,
    wikiUrl: getWikiUrl(b.wikiTitle),
    state,
    missingSkills: req.missingSkills,
    missingQuests: req.missingQuests,
    missingDiaries: req.missingDiaries,
    canPin: true,
    kc,
  };
}

function computeFrontierCollapsedIds(profile: AccountProfile): Set<string> {
  const completedSet = new Set(
    UPGRADE_TREE_NODES.filter((n) => isNodeCompleted(n, profile)).map((n) => n.id),
  );
  const collapsed = new Set<string>();
  const hasCompletedDescendant = (id: string): boolean => {
    for (const k of CHILDREN_BY_ID.get(id) ?? []) {
      if (completedSet.has(k.id) || hasCompletedDescendant(k.id)) return true;
    }
    return false;
  };

  for (const n of UPGRADE_TREE_NODES) {
    if (n.parentId === null || n.parentId === 'lumbridge-spawn') continue;
    const kids = CHILDREN_BY_ID.get(n.id) ?? [];
    if (kids.length === 0) continue;
    if (!completedSet.has(n.id) && !hasCompletedDescendant(n.id)) {
      collapsed.add(n.id);
    }
  }
  return collapsed;
}

function getLineageSets(focusId: string | null): {
  ancestors: Set<string>;
  descendants: Set<string>;
  activeNodes: Set<string>;
} {
  const ancestors = new Set<string>();
  const descendants = new Set<string>();
  const activeNodes = new Set<string>();
  if (!focusId) return { ancestors, descendants, activeNodes };

  activeNodes.add(focusId);

  let curr = TREE_NODE_BY_ID.get(focusId)?.parentId ?? null;
  while (curr) {
    ancestors.add(curr);
    activeNodes.add(curr);
    curr = TREE_NODE_BY_ID.get(curr)?.parentId ?? null;
  }

  for (const cross of TREE_NODE_BY_ID.get(focusId)?.crossLinks ?? []) {
    ancestors.add(cross);
    activeNodes.add(cross);
  }

  const queue = [focusId];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const child of CHILDREN_BY_ID.get(id) ?? []) {
      if (!descendants.has(child.id)) {
        descendants.add(child.id);
        activeNodes.add(child.id);
        queue.push(child.id);
      }
    }
  }

  return { ancestors, descendants, activeNodes };
}

function KindIcon({ kind }: { kind: JourneyNodeKind }) {
  if (kind === 'quest') return <ScrollText className="h-3.5 w-3.5 shrink-0" />;
  if (kind === 'diary') return <Award className="h-3.5 w-3.5 shrink-0" />;
  if (kind === 'milestone') return <Crown className="h-3.5 w-3.5 shrink-0" />;
  if (kind === 'gear') return <Shield className="h-3.5 w-3.5 shrink-0" />;
  return <Skull className="h-3.5 w-3.5 shrink-0" />;
}

export function JourneyMapView() {
  const {
    profile,
    cycleQuestStatus,
    toggleDiary,
    toggleMilestone,
    toggleGear,
    setBossKc,
    setPinnedGoal,
  } = useProfile();

  const [activeBranch, setActiveBranch] = useState<ActiveBranchView>('overview');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<'all' | JourneyNodeKind>('all');
  const [zoom, setZoom] = useState(0.88);
  const [pan, setPan] = useState({ x: 32, y: 24 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const dragMovedRef = useRef(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  zoomRef.current = zoom;
  panRef.current = pan;

  // Non-passive cursor-centered scroll-wheel zoom when inside a Branch Tree
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || activeBranch === 'overview') return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      const oldZoom = zoomRef.current;
      const oldPan = panRef.current;
      const factor = e.deltaY < 0 ? 1.09 : 0.91;
      const nextZoom = Math.max(0.42, Math.min(1.45, Number((oldZoom * factor).toFixed(3))));
      if (nextZoom === oldZoom) return;

      const scaleRatio = nextZoom / oldZoom;
      setZoom(nextZoom);
      setPan({
        x: cursorX - (cursorX - oldPan.x) * scaleRatio,
        y: cursorY - (cursorY - oldPan.y) * scaleRatio,
      });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [activeBranch]);

  // Press Escape to clear selection cleanly (stays in current branch)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId !== null) {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const completedSet = useMemo(
    () => new Set(UPGRADE_TREE_NODES.filter((n) => isNodeCompleted(n, profile)).map((n) => n.id)),
    [profile],
  );

  // Global node metadata map (used for branch summaries, Overview cards, and Inspector)
  const globalMetaById = useMemo(() => {
    const map = new Map<string, ResolvedTreeNodeMeta>();
    for (const node of UPGRADE_TREE_NODES) {
      const kids = CHILDREN_BY_ID.get(node.id) ?? [];
      const dummyPos: PositionedTreeNode = {
        node,
        x: 0,
        y: 0,
        cx: 0,
        cy: 0,
        angle: 0,
        depth: 0,
        directChildCount: kids.length,
        totalDescendantCount: 0,
        isKeystone: kids.length >= 2 || node.parentId === null,
      };
      map.set(node.id, resolveTreeNodeMeta(dummyPos, profile, completedSet));
    }
    return map;
  }, [profile, completedSet]);

  const globalFrontierNodes = useMemo(
    () =>
      Array.from(globalMetaById.values()).filter(
        (m) => m.node.parentId !== null && (m.state === 'unlockable' || m.state === 'in_progress'),
      ),
    [globalMetaById],
  );

  // Per-branch progress stats for top switcher pills + 6-Hub Overview cards
  const branchStats = useMemo(() => {
    return UPGRADE_BRANCHES.map((branch) => {
      const nodes = UPGRADE_TREE_NODES.filter((n) => n.branch === branch.id);
      const completed = nodes.filter((n) => completedSet.has(n.id)).length;
      const ready = nodes
        .map((n) => globalMetaById.get(n.id)!)
        .filter((m) => m.state === 'unlockable' || m.state === 'in_progress');
      const pct = Math.round((completed / Math.max(1, nodes.length)) * 100);
      return {
        branch,
        total: nodes.length,
        completed,
        pct,
        ready,
      };
    });
  }, [completedSet, globalMetaById]);

  const totalNonRoot = UPGRADE_TREE_NODES.length - 1;
  const totalCompleted = UPGRADE_TREE_NODES.filter(
    (n) => n.parentId !== null && completedSet.has(n.id),
  ).length;
  const completionPct = Math.round((totalCompleted / totalNonRoot) * 100);

  // Active branch layout (null when on Overview)
  const branchLayout: BranchTreeLayout | null = useMemo(() => {
    if (activeBranch === 'overview') return null;
    return computeBranchTreeLayout(activeBranch, collapsedIds);
  }, [activeBranch, collapsedIds]);

  const branchResolvedMap = useMemo(() => {
    const map = new Map<string, ResolvedTreeNodeMeta>();
    if (!branchLayout) return map;
    for (const pos of branchLayout.nodes) {
      map.set(pos.node.id, resolveTreeNodeMeta(pos, profile, completedSet));
    }
    return map;
  }, [branchLayout, profile, completedSet]);

  const branchResolvedList = useMemo(
    () => Array.from(branchResolvedMap.values()),
    [branchResolvedMap],
  );

  const highlightId = selectedId ?? hoveredId;
  const { ancestors, descendants, activeNodes } = useMemo(
    () => getLineageSets(highlightId),
    [highlightId],
  );

  const selectedMeta = useMemo(() => {
    if (!selectedId) return null;
    return branchResolvedMap.get(selectedId) ?? globalMetaById.get(selectedId) ?? null;
  }, [selectedId, branchResolvedMap, globalMetaById]);

  const selectedChildren = useMemo(() => {
    if (!selectedId) return [];
    return (CHILDREN_BY_ID.get(selectedId) ?? []).map((child) => ({
      node: child,
      completed: completedSet.has(child.id),
    }));
  }, [selectedId, completedSet]);

  const fitBranchToViewport = (targetLayout: BranchTreeLayout, targetZoom?: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padX = 48;
    const padY = 56;
    let z = targetZoom;
    if (z === undefined) {
      const fitX = (rect.width - padX) / targetLayout.width;
      const fitY = (rect.height - padY) / targetLayout.height;
      z = Math.max(0.46, Math.min(0.98, Number(Math.min(fitX, fitY).toFixed(3))));
    }
    setZoom(z);
    setPan({
      x: Math.round(rect.width * 0.5 - (targetLayout.width / 2) * z),
      y: Math.round(rect.height * 0.5 - (targetLayout.height / 2) * z),
    });
  };

  // Fit ONLY when entering a new branch (never when clicking tags inside the branch!)
  const lastFittedBranchRef = useRef<string | null>(null);
  useEffect(() => {
    if (activeBranch === 'overview') {
      lastFittedBranchRef.current = null;
      return;
    }
    if (!branchLayout || lastFittedBranchRef.current === activeBranch) return;
    lastFittedBranchRef.current = activeBranch;
    fitBranchToViewport(branchLayout);
  }, [activeBranch, branchLayout]);

  const openBranch = (
    branchId: Exclude<UpgradeBranchId, 'root'>,
    selectNodeId?: string,
  ) => {
    setActiveBranch(branchId);
    setSelectedId(selectNodeId ?? null);
    setHoveredId(null);

    // Ensure selected node's ancestors aren't collapsed
    if (selectNodeId) {
      setCollapsedIds((prev) => {
        let next: Set<string> | null = null;
        let curr = TREE_NODE_BY_ID.get(selectNodeId)?.parentId ?? null;
        while (curr) {
          if (prev.has(curr)) {
            if (!next) next = new Set(prev);
            next.delete(curr);
          }
          curr = TREE_NODE_BY_ID.get(curr)?.parentId ?? null;
        }
        return next ?? prev;
      });
    }
  };

  const jumpToNode = (nodeId: string) => {
    const node = TREE_NODE_BY_ID.get(nodeId);
    if (!node) return;
    if (node.branch === 'root') {
      setActiveBranch('overview');
      setSelectedId(nodeId);
      return;
    }
    if (activeBranch !== node.branch) {
      openBranch(node.branch, nodeId);
      return;
    }
    // Already in this branch: ensure ancestors are unfolded and select cleanly without teleporting
    setCollapsedIds((prev) => {
      let next: Set<string> | null = null;
      let curr = node.parentId;
      while (curr) {
        if (prev.has(curr)) {
          if (!next) next = new Set(prev);
          next.delete(curr);
        }
        curr = TREE_NODE_BY_ID.get(curr)?.parentId ?? null;
      }
      return next ?? prev;
    });
    setSelectedId(nodeId);
  };

  const toggleCollapse = (nodeId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const applyFrontierFolding = () => {
    const nextCollapsed = computeFrontierCollapsedIds(profile);
    setCollapsedIds(nextCollapsed);
    if (activeBranch !== 'overview') {
      const nextLayout = computeBranchTreeLayout(activeBranch, nextCollapsed);
      fitBranchToViewport(nextLayout);
    }
  };

  const expandFullBranch = () => {
    const empty = new Set<string>();
    setCollapsedIds(empty);
    if (activeBranch !== 'overview') {
      const nextLayout = computeBranchTreeLayout(activeBranch, empty);
      fitBranchToViewport(nextLayout);
    }
  };

  const handleToggleNodeCompletion = (meta: ResolvedTreeNodeMeta) => {
    if (meta.node.parentId === null) return;
    const wasComplete = meta.state === 'completed';

    if (meta.node.kind === 'quest') {
      cycleQuestStatus(meta.node.refId);
    } else if (meta.node.kind === 'diary') {
      toggleDiary(meta.node.refId);
    } else if (meta.node.kind === 'milestone') {
      toggleMilestone(meta.node.refId);
    } else if (meta.node.kind === 'gear') {
      toggleGear(meta.node.refId);
    } else {
      const b = BOSS_BY_ID.get(meta.node.refId)!;
      const currentKc = profile.bossKcs[b.womMetric] ?? 0;
      setBossKc(b.womMetric, currentKc > 0 ? 0 : 1);
    }

    if (!wasComplete && meta.pos.directChildCount > 0) {
      setCollapsedIds((prev) => {
        if (!prev.has(meta.node.id)) return prev;
        const next = new Set(prev);
        next.delete(meta.node.id);
        return next;
      });
    }
  };

  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (activeBranch === 'overview') return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    setIsDragging(true);
    dragMovedRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMovedRef.current = true;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const handleMouseUp = () => {
    if (isDragging && !dragMovedRef.current) {
      // Plain click on empty canvas clears active selection without shifting pan/zoom
      setSelectedId(null);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const hasCollapsedInActiveBranch = useMemo(() => {
    if (activeBranch === 'overview') return false;
    return UPGRADE_TREE_NODES.some(
      (n) => n.branch === activeBranch && collapsedIds.has(n.id),
    );
  }, [activeBranch, collapsedIds]);

  const leftOverviewBranches = branchStats.slice(0, 3);
  const rightOverviewBranches = branchStats.slice(3, 6);

  return (
    <div className="space-y-4">
      {/* Top Controls & Branch Switcher */}
      <section className="osrs-panel rounded-xl p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-primary-200">
                Gielinor Upgrade Tree
              </h2>
              <span className="badge preset-tonal-success text-[11px] font-semibold">
                {totalCompleted}/{totalNonRoot} Unlocked ({completionPct}%)
              </span>
              <span className="badge preset-filled-primary-500 text-[11px] font-bold">
                {globalFrontierNodes.length} Ready to Unlock
              </span>
            </div>
            <p className="text-xs text-surface-400">
              {activeBranch === 'overview'
                ? 'Choose any of the 6 progression branches below to explore its clean upgrade tree at full readable scale.'
                : 'Click any tag to inspect its requirements and highlight its unlock path • Double-click to unlock • Scroll to zoom • Drag to pan.'}
            </p>
          </div>

          {/* Branch-Specific Controls (only shown when inside a Branch Tree) */}
          {activeBranch !== 'overview' && branchLayout && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Full Branch vs Frontier Fold */}
              <div className="flex items-center gap-1 rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={expandFullBranch}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                    !hasCollapsedInActiveBranch
                      ? 'bg-primary-500 font-semibold text-surface-950'
                      : 'text-surface-300 hover:text-surface-100'
                  }`}
                  title="Show every unlock in this branch"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Full Branch
                </button>
                <button
                  type="button"
                  onClick={applyFrontierFolding}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                    hasCollapsedInActiveBranch
                      ? 'bg-primary-500 font-semibold text-surface-950'
                      : 'text-surface-300 hover:text-surface-100'
                  }`}
                  title="Fold deep locked sub-branches behind +N buds"
                >
                  <Focus className="h-3.5 w-3.5" />
                  Frontier Only
                </button>
              </div>

              {/* Kind Filter */}
              <div className="flex rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'quest', label: 'Quests' },
                    { id: 'milestone', label: 'Milestones' },
                    { id: 'diary', label: 'Diaries' },
                    { id: 'gear', label: 'Gear' },
                    { id: 'boss', label: 'Bosses' },
                  ] as const
                ).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setKindFilter(k.id)}
                    className={`rounded px-2 py-1 ${
                      kindFilter === k.id
                        ? 'bg-surface-700 font-semibold text-surface-50'
                        : 'text-surface-400 hover:text-surface-200'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1 rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.42, Number((z - 0.1).toFixed(2))))}
                  className="rounded p-1 text-surface-300 hover:bg-surface-800"
                  title="Zoom out"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center font-mono text-[11px] text-surface-200">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.1).toFixed(2))))}
                  className="rounded p-1 text-surface-300 hover:bg-surface-800"
                  title="Zoom in"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => fitBranchToViewport(branchLayout)}
                  className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-surface-300 hover:bg-surface-800 hover:text-primary-200"
                  title="Fit branch to viewport"
                >
                  <Scan className="h-3.5 w-3.5" />
                  Fit
                </button>
                <button
                  type="button"
                  onClick={() => fitBranchToViewport(branchLayout, 0.92)}
                  className="rounded p-1 text-surface-300 hover:bg-surface-800"
                  title="Reset zoom to ~92%"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Branch Tabs Bar */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveBranch('overview');
              setSelectedId(null);
              setHoveredId(null);
            }}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
              activeBranch === 'overview'
                ? 'border-primary-400 bg-primary-500 text-surface-950'
                : 'border-surface-700 bg-surface-950/80 text-surface-200 hover:border-primary-400 hover:text-primary-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Overview (6 Hubs)
          </button>

          {branchStats.map(({ branch, completed, total }) => {
            const isActive = activeBranch === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => openBranch(branch.id)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition ${
                  isActive
                    ? 'border-primary-400 bg-primary-500/20 font-semibold text-primary-100 shadow-sm'
                    : 'border-surface-700/90 bg-surface-950/75 text-surface-200 hover:border-primary-400 hover:text-primary-200'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: branch.accent }}
                />
                <span>{branch.label}</span>
                <span className="rounded bg-surface-900/90 px-1.5 py-0.5 font-mono text-[10px] text-surface-400">
                  {completed}/{total}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3">
          <Progress
            value={completionPct}
            max={100}
            height="h-2"
            trackBg="bg-surface-800"
            meterBg="bg-success-500"
          />
        </div>

        {/* Legend */}
        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-surface-300">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-success-500" /> Unlocked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-warning-400" /> In Progress
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary-400 ring-2 ring-primary-400/40" />{' '}
            Ready to Unlock
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-surface-600" /> Locked Behind Parent / Stats
          </span>
          <span className="flex items-center gap-1 text-primary-300/90">
            <GitFork className="h-3 w-3" /> Keystone Hub
          </span>
          {selectedId && (
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="ml-auto font-semibold text-primary-300 underline-offset-2 hover:underline"
            >
              Clear selection
            </button>
          )}
        </div>
      </section>

      {/* Main Split: 6-Hub Overview OR Dedicated Branch Tree + Inspector */}
      <div className="grid gap-4 xl:grid-cols-12">
        {activeBranch === 'overview' ? (
          /* ===================== CLEAN 6-HUB CONSTELLATION OVERVIEW ===================== */
          <div
            className="osrs-panel relative flex min-h-[640px] flex-col justify-center overflow-hidden rounded-xl p-5 xl:col-span-9"
            style={{
              backgroundImage: 'radial-gradient(rgba(212, 155, 36, 0.08) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Subtle decorative radial SVG curves connecting Lumbridge center to the 6 hubs on desktop */}
            <svg
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            >
              <circle cx="500" cy="300" r="145" fill="#d49b24" fillOpacity="0.045" />
              <ellipse
                cx="500"
                cy="300"
                rx="230"
                ry="190"
                fill="none"
                stroke="#d49b24"
                strokeOpacity="0.08"
                strokeWidth="1.5"
                strokeDasharray="6 10"
              />
              {/* Left 3 hub curves */}
              {[105, 300, 495].map((y, idx) => (
                <path
                  key={`left-arc-${idx}`}
                  d={`M 500 300 C 405 300, 395 ${y}, 315 ${y}`}
                  fill="none"
                  stroke={leftOverviewBranches[idx]?.branch.accent ?? '#d49b24'}
                  strokeOpacity="0.45"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ))}
              {/* Right 3 hub curves */}
              {[105, 300, 495].map((y, idx) => (
                <path
                  key={`right-arc-${idx}`}
                  d={`M 500 300 C 595 300, 605 ${y}, 685 ${y}`}
                  fill="none"
                  stroke={rightOverviewBranches[idx]?.branch.accent ?? '#d49b24'}
                  strokeOpacity="0.45"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ))}
            </svg>

            <div className="relative z-10 grid items-center gap-5 lg:grid-cols-11">
              {/* Left 3 Branch Cards */}
              <div className="space-y-4 lg:col-span-4">
                {leftOverviewBranches.map(({ branch, completed, total, pct, ready }) => (
                  <div
                    key={branch.id}
                    onClick={() => openBranch(branch.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openBranch(branch.id);
                      }
                    }}
                    className="group cursor-pointer rounded-xl border border-surface-700/90 bg-surface-950/92 p-4 shadow-lg transition hover:-translate-y-0.5 hover:border-primary-400/80 hover:shadow-[0_0_24px_rgba(229,177,52,0.16)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full shadow-sm"
                          style={{ backgroundColor: branch.accent }}
                        />
                        <h3 className="font-display text-sm font-bold text-surface-50 group-hover:text-primary-200">
                          {branch.label}
                        </h3>
                      </div>
                      <span className="rounded-full bg-surface-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-surface-300">
                        {completed}/{total}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-surface-400">
                      {branch.summary}
                    </p>

                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: branch.accent,
                        }}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                      {ready.length > 0 ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openBranch(branch.id, ready[0].node.id);
                          }}
                          className="badge preset-tonal-primary max-w-[190px] truncate text-[10px] hover:preset-filled-primary-500"
                          title={`Jump to ${ready[0].title}`}
                        >
                          Next: {ready[0].node.shortLabel}
                        </button>
                      ) : (
                        <span className="text-[10px] text-surface-500">
                          {completed === total ? 'Branch Complete!' : 'Explore prerequisites'}
                        </span>
                      )}
                      <span className="flex items-center gap-0.5 font-semibold text-primary-300 group-hover:translate-x-0.5 transition">
                        Open <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Center Lumbridge Spawn Medallion */}
              <div className="flex flex-col items-center justify-center lg:col-span-3">
                <button
                  type="button"
                  onClick={() => setSelectedId('lumbridge-spawn')}
                  className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-primary-300 bg-primary-950/95 p-4 text-center shadow-[0_0_40px_rgba(229,177,52,0.35)] transition hover:scale-[1.03]"
                >
                  <Crown className="h-6 w-6 text-primary-300" />
                  <span className="mt-1 text-[10px] font-bold tracking-widest text-primary-300 uppercase">
                    Start Here
                  </span>
                  <span className="mt-0.5 font-display text-base font-bold text-primary-100">
                    Lumbridge Spawn
                  </span>
                  <span className="mt-2 rounded-full bg-surface-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-success-300">
                    {completionPct}% Complete
                  </span>
                  <span className="mt-1 text-[10px] text-surface-300">
                    {totalCompleted} of {totalNonRoot} unlocks
                  </span>
                </button>
                <p className="mt-3 max-w-[190px] text-center text-[11px] text-surface-400">
                  Pick any branch to open its clean, readable upgrade tree.
                </p>
              </div>

              {/* Right 3 Branch Cards */}
              <div className="space-y-4 lg:col-span-4">
                {rightOverviewBranches.map(({ branch, completed, total, pct, ready }) => (
                  <div
                    key={branch.id}
                    onClick={() => openBranch(branch.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openBranch(branch.id);
                      }
                    }}
                    className="group cursor-pointer rounded-xl border border-surface-700/90 bg-surface-950/92 p-4 shadow-lg transition hover:-translate-y-0.5 hover:border-primary-400/80 hover:shadow-[0_0_24px_rgba(229,177,52,0.16)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full shadow-sm"
                          style={{ backgroundColor: branch.accent }}
                        />
                        <h3 className="font-display text-sm font-bold text-surface-50 group-hover:text-primary-200">
                          {branch.label}
                        </h3>
                      </div>
                      <span className="rounded-full bg-surface-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-surface-300">
                        {completed}/{total}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-surface-400">
                      {branch.summary}
                    </p>

                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: branch.accent,
                        }}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                      {ready.length > 0 ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openBranch(branch.id, ready[0].node.id);
                          }}
                          className="badge preset-tonal-primary max-w-[190px] truncate text-[10px] hover:preset-filled-primary-500"
                          title={`Jump to ${ready[0].title}`}
                        >
                          Next: {ready[0].node.shortLabel}
                        </button>
                      ) : (
                        <span className="text-[10px] text-surface-500">
                          {completed === total ? 'Branch Complete!' : 'Explore prerequisites'}
                        </span>
                      )}
                      <span className="flex items-center gap-0.5 font-semibold text-primary-300 group-hover:translate-x-0.5 transition">
                        Open <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ===================== DEDICATED PER-BRANCH ORGANIC TREE ===================== */
          <div
            ref={viewportRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              setIsDragging(false);
              dragStartRef.current = null;
              setHoveredId(null);
            }}
            className={`osrs-panel isolate relative h-[640px] overflow-hidden rounded-xl select-none xl:col-span-9 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{
              backgroundImage: 'radial-gradient(rgba(212, 155, 36, 0.08) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Compact Top-Left Branch Header Pill */}
            {branchLayout && (
              <div className="absolute top-3 left-3 z-30 flex items-center gap-2 rounded-lg border border-surface-700/90 bg-surface-950/90 px-3 py-1.5 text-xs shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBranch('overview');
                    setSelectedId(null);
                  }}
                  className="flex items-center gap-1 rounded border border-surface-700 bg-surface-900 px-2 py-0.5 text-[11px] font-semibold text-primary-200 hover:border-primary-400"
                >
                  <ArrowLeft className="h-3 w-3" />
                  All Branches
                </button>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: branchLayout.branch.accent }}
                />
                <span className="font-display font-bold text-surface-100">
                  {branchLayout.branch.label}
                </span>
                <span className="text-[11px] text-surface-400">
                  ({branchLayout.nodes.length} shown)
                </span>
              </div>
            )}

            {branchLayout && (
              <div
                style={{
                  width: branchLayout.width,
                  height: branchLayout.height,
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                }}
                className="relative"
              >
                {/* Organic Smooth S-Curves Connecting Parent -> Unlocks */}
                <svg
                  width={branchLayout.width}
                  height={branchLayout.height}
                  className="pointer-events-none absolute inset-0"
                >
                  {branchLayout.edges.map((edge) => {
                    const from = branchResolvedMap.get(edge.from);
                    const to = branchResolvedMap.get(edge.to);
                    if (!from || !to) return null;

                    const x1 = from.pos.x + branchLayout.nodeW;
                    const y1 = from.pos.cy;
                    const x2 = to.pos.x;
                    const y2 = to.pos.cy;
                    const midX = (x1 + x2) / 2;
                    const path = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

                    const isHighlighted =
                      highlightId !== null &&
                      activeNodes.has(edge.from) &&
                      activeNodes.has(edge.to) &&
                      ((ancestors.has(edge.from) &&
                        (ancestors.has(edge.to) || edge.to === highlightId)) ||
                        (descendants.has(edge.to) &&
                          (descendants.has(edge.from) || edge.from === highlightId)));

                    const bothDone = from.state === 'completed' && to.state === 'completed';
                    const frontierEdge =
                      from.state === 'completed' &&
                      (to.state === 'unlockable' || to.state === 'in_progress');
                    const branchColor = branchLayout.branch.accent;

                    let stroke = branchColor;
                    let strokeWidth = 2;
                    let opacity = highlightId ? 0.14 : 0.42;

                    if (bothDone) {
                      stroke = '#22b058';
                      strokeWidth = 2.8;
                      opacity = highlightId ? (isHighlighted ? 1 : 0.2) : 0.9;
                    } else if (frontierEdge) {
                      stroke = '#f0c654';
                      strokeWidth = 2.6;
                      opacity = highlightId ? (isHighlighted ? 1 : 0.25) : 0.95;
                    }

                    if (isHighlighted) {
                      stroke = bothDone ? '#45ca76' : '#f0c654';
                      strokeWidth = 3.4;
                      opacity = 1;
                    }

                    return (
                      <path
                        key={`${edge.from}->${edge.to}`}
                        d={path}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeOpacity={opacity}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* Intra-branch secondary links if both endpoints are visible in this branch */}
                  {highlightId &&
                    (TREE_NODE_BY_ID.get(highlightId)?.crossLinks ?? []).map((srcId) => {
                      const from = branchResolvedMap.get(srcId);
                      const to = branchResolvedMap.get(highlightId);
                      if (!from || !to) return null;
                      const x1 = from.pos.cx;
                      const y1 = from.pos.cy;
                      const x2 = to.pos.cx;
                      const y2 = to.pos.cy;
                      const ctrlX = (x1 + x2) / 2;
                      const ctrlY = Math.min(y1, y2) - 48;
                      return (
                        <path
                          key={`cross:${srcId}->${highlightId}`}
                          d={`M ${x1} ${y1} Q ${ctrlX} ${ctrlY}, ${x2} ${y2}`}
                          fill="none"
                          stroke={from.state === 'completed' ? '#45ca76' : '#f0c654'}
                          strokeWidth={2.2}
                          strokeOpacity={0.9}
                          strokeDasharray="6 5"
                          strokeLinecap="round"
                        />
                      );
                    })}
                </svg>

                {/* Crisp Branch Tag Pills (Zero Teleporting on Click!) */}
                {branchResolvedList.map((meta) => {
                  const { pos, node } = meta;
                  const isBranchRoot = pos.depth === 0;
                  const isSelected = selectedId === node.id;
                  const isPinned = profile.pinnedGoalId === node.refId;
                  const isCollapsed = collapsedIds.has(node.id);
                  const matchesFilter = kindFilter === 'all' || node.kind === kindFilter;
                  const inLineage = !highlightId || activeNodes.has(node.id);
                  const dimmed = !matchesFilter || !inLineage;
                  const branchColor = BRANCH_ACCENT.get(node.branch) ?? '#d49b24';

                  const stateClasses =
                    meta.state === 'completed'
                      ? 'border-success-500/85 bg-success-950/92 text-success-50 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                      : meta.state === 'in_progress'
                        ? 'border-warning-400 bg-warning-950/92 text-warning-50 shadow-[0_0_22px_rgba(245,158,11,0.36)]'
                        : meta.state === 'unlockable'
                          ? 'border-primary-400 bg-surface-900 text-primary-50 shadow-[0_0_24px_rgba(229,177,52,0.36)]'
                          : meta.state === 'almost_ready'
                            ? 'border-warning-700/75 bg-surface-900/95 text-surface-100'
                            : 'border-surface-700/80 bg-surface-950/92 text-surface-300';

                  return (
                    <div
                      key={node.id}
                      style={{
                        left: pos.x,
                        top: pos.y,
                        width: branchLayout.nodeW,
                        height: branchLayout.nodeH,
                      }}
                      className={`absolute transition-opacity duration-150 ${
                        isSelected ? 'z-30' : isBranchRoot ? 'z-20' : 'z-10 hover:z-20'
                      } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredId(node.id)}
                        onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                        onClick={() => setSelectedId((prev) => (prev === node.id ? null : node.id))}
                        onDoubleClick={() => handleToggleNodeCompletion(meta)}
                        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-full border px-4 py-2 text-left transition hover:scale-[1.03] ${stateClasses} ${
                          pos.isKeystone ? 'border-2' : ''
                        } ${
                          isSelected
                            ? 'ring-2 ring-primary-300 ring-offset-2 ring-offset-surface-950'
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="flex items-center gap-1 text-[9px] font-bold tracking-wider uppercase"
                            style={{ color: branchColor }}
                          >
                            <KindIcon kind={node.kind} />
                            {node.unlockTag ?? node.kind}
                          </span>
                          <span className="flex items-center gap-1">
                            {isPinned && <Pin className="h-3 w-3 text-primary-300" />}
                            {meta.state === 'completed' && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-success-400" />
                            )}
                            {meta.state === 'in_progress' && (
                              <Clock className="h-3.5 w-3.5 text-warning-300" />
                            )}
                            {meta.state === 'unlockable' && (
                              <Sparkles className="h-3.5 w-3.5 text-primary-300" />
                            )}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate font-display text-xs font-bold leading-tight">
                            {node.shortLabel}
                          </span>
                          {pos.directChildCount >= 2 && (
                            <span className="shrink-0 rounded-full bg-surface-950/75 px-1.5 py-0.5 text-[9px] font-bold text-primary-300">
                              +{pos.directChildCount}
                            </span>
                          )}
                        </div>
                      </button>

                      {/* Optional In-Place Sub-Branch Collapse/Expand Bud */}
                      {pos.directChildCount > 0 && !isBranchRoot && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCollapse(node.id);
                          }}
                          style={{
                            left: branchLayout.nodeW + 8,
                            top: branchLayout.nodeH / 2,
                          }}
                          title={
                            isCollapsed
                              ? `Expand ${pos.totalDescendantCount} unlocks behind ${node.shortLabel}`
                              : `Fold unlocks behind ${node.shortLabel}`
                          }
                          className={`absolute z-30 flex h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border px-1.5 text-[10px] font-bold shadow-lg transition ${
                            isCollapsed
                              ? 'border-primary-300 bg-primary-500 text-surface-950 hover:scale-110'
                              : 'border-surface-600 bg-surface-900 text-surface-300 hover:border-primary-400 hover:text-primary-200'
                          }`}
                        >
                          {isCollapsed ? (
                            <span className="flex items-center gap-0.5">
                              <Plus className="h-2.5 w-2.5" />
                              {pos.totalDescendantCount}
                            </span>
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Right Upgrade Inspector Panel */}
        <aside className="osrs-panel-gold flex flex-col justify-between rounded-xl p-4 xl:col-span-3">
          {selectedMeta ? (
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`badge text-[10px] font-bold uppercase ${
                      selectedMeta.state === 'completed'
                        ? 'preset-tonal-success'
                        : selectedMeta.state === 'in_progress'
                          ? 'preset-filled-warning-500'
                          : selectedMeta.state === 'unlockable'
                            ? 'preset-filled-primary-500'
                            : selectedMeta.state === 'almost_ready'
                              ? 'preset-tonal-warning'
                              : 'preset-tonal-error'
                    }`}
                  >
                    {selectedMeta.state === 'unlockable'
                      ? 'Ready to Unlock'
                      : selectedMeta.state.replace('_', ' ')}
                  </span>
                  <span className="badge preset-tonal-surface text-[10px] uppercase">
                    {selectedMeta.node.kind}
                  </span>
                  {selectedMeta.pos.totalDescendantCount > 0 && (
                    <span className="badge preset-tonal-primary text-[10px] font-bold">
                      Unlocks {selectedMeta.pos.totalDescendantCount} down-tree
                    </span>
                  )}
                  {typeof selectedMeta.kc === 'number' && selectedMeta.kc > 0 && (
                    <span className="badge preset-tonal-tertiary text-[10px] font-bold">
                      {selectedMeta.kc} KC
                    </span>
                  )}
                </div>

                <h3 className="mt-2 font-display text-base font-bold text-primary-200">
                  {selectedMeta.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-surface-200">
                  {selectedMeta.whyItMatters}
                </p>
              </div>

              <div className="rounded-lg border border-surface-700/80 bg-surface-950/65 p-3 text-xs text-surface-200">
                <span className="font-semibold text-primary-300">
                  {profile.accountMode === 'ironman' ? 'Ironman Tip: ' : 'Main Tip: '}
                </span>
                {selectedMeta.advice}
              </div>

              {/* Missing Requirements */}
              {selectedMeta.state !== 'completed' &&
                (selectedMeta.missingSkills.length > 0 ||
                  selectedMeta.missingQuests.length > 0 ||
                  selectedMeta.missingDiaries.length > 0) && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-surface-300 uppercase">
                      Requirements Needed
                    </div>
                    <div className="flex flex-wrap gap-1 text-[11px]">
                      {selectedMeta.missingSkills.slice(0, 8).map((ms) => (
                        <span key={ms.skill} className="badge preset-tonal-warning">
                          {ms.required} {ms.skill} ({ms.current})
                        </span>
                      ))}
                      {selectedMeta.missingSkills.length > 8 && (
                        <span className="badge preset-tonal-surface">
                          +{selectedMeta.missingSkills.length - 8} more skills
                        </span>
                      )}
                      {selectedMeta.missingQuests.map((mq) => (
                        <span key={mq} className="badge preset-tonal-error">
                          Quest: {mq}
                        </span>
                      ))}
                      {selectedMeta.missingDiaries.map((md) => (
                        <span key={md} className="badge preset-tonal-error">
                          Diary: {md}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              {/* Lineage Navigation */}
              <div className="space-y-3">
                {selectedMeta.node.parentId && (
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-surface-400 uppercase">
                      Unlocked By
                    </div>
                    {(() => {
                      const p = TREE_NODE_BY_ID.get(selectedMeta.node.parentId!);
                      if (!p) return null;
                      const pDone = completedSet.has(p.id);
                      return (
                        <button
                          type="button"
                          onClick={() => jumpToNode(p.id)}
                          className={`badge cursor-pointer text-[11px] ${
                            pDone
                              ? 'preset-tonal-success'
                              : 'preset-tonal-surface hover:preset-tonal-primary'
                          }`}
                        >
                          {p.shortLabel}
                        </button>
                      );
                    })()}
                  </div>
                )}

                {(selectedMeta.node.crossLinks?.length ?? 0) > 0 && (
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-surface-400 uppercase">
                      Also Connects From
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMeta.node.crossLinks!.map((cid) => {
                        const cross = TREE_NODE_BY_ID.get(cid);
                        if (!cross) return null;
                        const cDone = completedSet.has(cid);
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => jumpToNode(cid)}
                            className={`badge cursor-pointer text-[11px] ${
                              cDone
                                ? 'preset-tonal-success'
                                : 'preset-tonal-surface hover:preset-tonal-primary'
                            }`}
                          >
                            {cross.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedChildren.length > 0 && (
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-surface-400 uppercase">
                      Directly Unlocks ({selectedChildren.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedChildren.map(({ node: c, completed }) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => jumpToNode(c.id)}
                          className={`badge cursor-pointer gap-0.5 text-[11px] ${
                            completed
                              ? 'preset-tonal-success'
                              : 'preset-tonal-primary hover:preset-filled-primary-500'
                          }`}
                        >
                          <ChevronRight className="h-3 w-3" />
                          {c.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              {selectedMeta.node.parentId !== null && (
                <div className="flex flex-wrap gap-2 border-t border-surface-700/80 pt-3">
                  <button
                    type="button"
                    onClick={() => handleToggleNodeCompletion(selectedMeta)}
                    className={`btn btn-sm flex-1 gap-1.5 text-xs font-semibold ${
                      selectedMeta.state === 'completed'
                        ? 'preset-tonal-surface'
                        : 'preset-filled-success-500'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {selectedMeta.state === 'completed'
                      ? selectedMeta.node.kind === 'quest'
                        ? 'Cycle'
                        : 'Undo'
                      : 'Unlock'}
                  </button>

                  {selectedMeta.canPin && (
                    <button
                      type="button"
                      onClick={() =>
                        setPinnedGoal(
                          profile.pinnedGoalId === selectedMeta.node.refId
                            ? undefined
                            : selectedMeta.node.refId,
                        )
                      }
                      className={`btn btn-sm gap-1 text-xs ${
                        profile.pinnedGoalId === selectedMeta.node.refId
                          ? 'preset-filled-primary-500'
                          : 'preset-tonal-surface'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                      {profile.pinnedGoalId === selectedMeta.node.refId ? 'Pinned' : 'Pin'}
                    </button>
                  )}

                  <a
                    href={selectedMeta.wikiUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm preset-tonal-primary gap-1 text-xs"
                  >
                    Wiki <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center text-xs text-surface-400">
              <GitFork className="mb-2 h-7 w-7 text-primary-400" />
              <p className="font-display text-sm font-bold text-surface-200">
                {activeBranch === 'overview' ? 'Pick a Branch to Explore' : 'Inspect Any Unlock'}
              </p>
              <p className="mt-1.5 max-w-xs leading-relaxed">
                {activeBranch === 'overview'
                  ? 'Every branch is a clean, dedicated upgrade tree (12–29 unlocks) so nothing feels crowded or jumpy.'
                  : 'Click any tag in this branch to see its requirements, Ironman/Main tip, and direct unlock path — without the canvas jumping around.'}
              </p>
            </div>
          )}

          {/* Quick Jump to Frontier Unlocks */}
          <div className="mt-4 border-t border-surface-800 pt-3">
            <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-surface-400 uppercase">
              Ready to Unlock Next ({globalFrontierNodes.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {globalFrontierNodes.slice(0, 8).map((m) => (
                <button
                  key={m.node.id}
                  type="button"
                  onClick={() => jumpToNode(m.node.id)}
                  className="badge preset-tonal-primary cursor-pointer text-[11px] hover:preset-filled-primary-500"
                >
                  {m.node.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

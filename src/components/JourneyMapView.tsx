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
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  Eye,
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
  computeFocusedTreeLayout,
  computeUpgradeTreeLayout,
  computeZoomLodVisibleIds,
  getAncestorTrail,
  getZoomLodTier,
  UPGRADE_BRANCHES,
  UPGRADE_TREE_NODES,
  type FocusDepth,
  type FocusedTreeLayout,
  type JourneyNodeKind,
  type PositionedTreeNode,
  type UpgradeTreeLayout,
  type UpgradeTreeNodeDef,
} from '../data/journey';
import { ACCOUNT_MILESTONES } from '../data/milestones';
import { DIARIES, QUESTS } from '../data/quests';
import { evaluateRequirements, isMilestoneCompleted } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';
import type { AccountProfile, MissingSkill } from '../types/osrs';

const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
const DIARY_BY_ID = new Map(DIARIES.map((d) => [d.id, d]));
const GEAR_BY_ID = new Map(GEAR_ITEMS.map((g) => [g.id, g]));
const BOSS_BY_ID = new Map(BOSSES.map((b) => [b.id, b]));
const MILESTONE_BY_ID = new Map(ACCOUNT_MILESTONES.map((m) => [m.id, m]));
const TREE_NODE_BY_ID = new Map(UPGRADE_TREE_NODES.map((n) => [n.id, n]));
const BRANCH_ACCENT = new Map(UPGRADE_BRANCHES.map((b) => [b.id, b.accent]));
const CHILDREN_COUNT_BY_ID = new Map<string, number>();
for (const n of UPGRADE_TREE_NODES) {
  if (n.parentId) {
    CHILDREN_COUNT_BY_ID.set(n.parentId, (CHILDREN_COUNT_BY_ID.get(n.parentId) ?? 0) + 1);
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

/**
 * Computes smart initial collapsed nodes for "Frontier Focus":
 * keeps completed nodes + their immediate unlockable frontier expanded,
 * while folding deep locked subtrees so the tree feels crisp and progressive.
 */
function computeFrontierCollapsedIds(profile: AccountProfile): Set<string> {
  const completedSet = new Set(
    UPGRADE_TREE_NODES.filter((n) => isNodeCompleted(n, profile)).map((n) => n.id),
  );
  const childrenMap = new Map<string, UpgradeTreeNodeDef[]>();
  for (const n of UPGRADE_TREE_NODES) {
    if (n.parentId) {
      const list = childrenMap.get(n.parentId) ?? [];
      list.push(n);
      childrenMap.set(n.parentId, list);
    }
  }

  const collapsed = new Set<string>();
  for (const n of UPGRADE_TREE_NODES) {
    if (n.parentId === null) continue;
    const kids = childrenMap.get(n.id) ?? [];
    if (kids.length === 0) continue;
    // Collapse any non-completed node that has children (its descendants are still locked behind it),
    // UNLESS one of its descendants is already completed (e.g., player skipped ahead via GE/WikiSync)
    const hasCompletedDescendant = (id: string): boolean => {
      for (const k of childrenMap.get(id) ?? []) {
        if (completedSet.has(k.id) || hasCompletedDescendant(k.id)) return true;
      }
      return false;
    };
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

  // Walk up parent chain to root
  let curr = TREE_NODE_BY_ID.get(focusId)?.parentId ?? null;
  while (curr) {
    ancestors.add(curr);
    activeNodes.add(curr);
    curr = TREE_NODE_BY_ID.get(curr)?.parentId ?? null;
  }

  // Also include direct crossLinks in active set
  for (const cross of TREE_NODE_BY_ID.get(focusId)?.crossLinks ?? []) {
    ancestors.add(cross);
    activeNodes.add(cross);
  }

  // Walk down all descendants
  const queue = [focusId];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const n of UPGRADE_TREE_NODES) {
      if (n.parentId === id && !descendants.has(n.id)) {
        descendants.add(n.id);
        activeNodes.add(n.id);
        queue.push(n.id);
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

  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() =>
    computeFrontierCollapsedIds(profile),
  );
  const [focusRootId, setFocusRootId] = useState<string | null>(null);
  const [focusDepth, setFocusDepth] = useState<FocusDepth>(2);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<'all' | JourneyNodeKind>('all');
  const [zoomLodEnabled, setZoomLodEnabled] = useState(true);
  const [zoom, setZoom] = useState(0.68);
  const [pan, setPan] = useState({ x: 24, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  zoomRef.current = zoom;
  panRef.current = pan;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      const oldZoom = zoomRef.current;
      const oldPan = panRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const nextZoom = Math.max(0.22, Math.min(1.5, Number((oldZoom * factor).toFixed(3))));
      if (nextZoom === oldZoom) return;

      const scaleRatio = nextZoom / oldZoom;
      const nextPan = {
        x: cursorX - (cursorX - oldPan.x) * scaleRatio,
        y: cursorY - (cursorY - oldPan.y) * scaleRatio,
      };

      setZoom(nextZoom);
      setPan(nextPan);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Press Escape to exit Focus Mode back to Overview
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (focusRootId !== null || selectedId !== null)) {
        setFocusRootId(null);
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusRootId, selectedId]);

  const completedSet = useMemo(
    () => new Set(UPGRADE_TREE_NODES.filter((n) => isNodeCompleted(n, profile)).map((n) => n.id)),
    [profile],
  );

  // Global unlockable/in-progress frontier across the full tree (used for HUD & LOD priority)
  const globalFrontierNodes = useMemo(() => {
    const dummyPos = (node: UpgradeTreeNodeDef): PositionedTreeNode => ({
      node,
      x: 0,
      y: 0,
      cx: 0,
      cy: 0,
      angle: 0,
      depth: 0,
      directChildCount: CHILDREN_COUNT_BY_ID.get(node.id) ?? 0,
      totalDescendantCount: 0,
      isKeystone: (CHILDREN_COUNT_BY_ID.get(node.id) ?? 0) >= 2 || node.parentId === null,
    });
    return UPGRADE_TREE_NODES.filter((n) => n.parentId !== null)
      .map((n) => resolveTreeNodeMeta(dummyPos(n), profile, completedSet))
      .filter((m) => m.state === 'unlockable' || m.state === 'in_progress');
  }, [profile, completedSet]);

  const frontierIdSet = useMemo(
    () => new Set(globalFrontierNodes.map((m) => m.node.id)),
    [globalFrontierNodes],
  );

  const overviewLayout = useMemo(() => computeUpgradeTreeLayout(collapsedIds), [collapsedIds]);
  const focusedLayout: FocusedTreeLayout | null = useMemo(
    () => (focusRootId ? computeFocusedTreeLayout(focusRootId, focusDepth) : null),
    [focusRootId, focusDepth],
  );
  const layout: UpgradeTreeLayout = focusedLayout ?? overviewLayout;
  const isFocusMode = focusedLayout !== null;

  const resolvedMap = useMemo(() => {
    const map = new Map<string, ResolvedTreeNodeMeta>();
    for (const pos of layout.nodes) {
      map.set(pos.node.id, resolveTreeNodeMeta(pos, profile, completedSet));
    }
    return map;
  }, [layout.nodes, profile, completedSet]);

  const resolvedList = useMemo(() => Array.from(resolvedMap.values()), [resolvedMap]);

  // Semantic Zoom Level-of-Detail (only active in Overview mode when enabled)
  const zoomLodTier = getZoomLodTier(zoom);
  const lodVisibleIds = useMemo(() => {
    if (isFocusMode || !zoomLodEnabled) {
      return new Set(layout.nodes.map((p) => p.node.id));
    }
    return computeZoomLodVisibleIds(layout, zoom, completedSet, frontierIdSet);
  }, [isFocusMode, zoomLodEnabled, layout, zoom, completedSet, frontierIdSet]);

  // Final visible set (hides LOD-culled tags in Overview & non-matching kindFilter tags)
  const visibleNodeIds = useMemo(() => {
    const set = new Set<string>();
    for (const meta of resolvedList) {
      if (!lodVisibleIds.has(meta.node.id)) continue;
      if (kindFilter !== 'all' && meta.node.kind !== kindFilter) continue;
      set.add(meta.node.id);
    }
    return set;
  }, [resolvedList, lodVisibleIds, kindFilter]);

  const lodHiddenCount = isFocusMode ? 0 : Math.max(0, layout.nodes.length - lodVisibleIds.size);

  // Global stats across entire tree
  const totalNonRoot = UPGRADE_TREE_NODES.length - 1;
  const totalCompleted = UPGRADE_TREE_NODES.filter(
    (n) => n.parentId !== null && completedSet.has(n.id),
  ).length;
  const completionPct = Math.round((totalCompleted / totalNonRoot) * 100);

  // Hover emphasis (light accent on hovered lineage without obscuring the active cluster)
  const { ancestors, descendants, activeNodes } = useMemo(
    () => getLineageSets(hoveredId),
    [hoveredId],
  );

  const selectedMeta = selectedId ? resolvedMap.get(selectedId) ?? null : null;

  const selectedChildren = useMemo(() => {
    if (!selectedId) return [];
    return UPGRADE_TREE_NODES.filter((n) => n.parentId === selectedId).map((child) => ({
      node: child,
      completed: completedSet.has(child.id),
      visible: visibleNodeIds.has(child.id),
    }));
  }, [selectedId, completedSet, visibleNodeIds]);

  const focusTrail = useMemo(
    () => (focusRootId ? getAncestorTrail(focusRootId) : []),
    [focusRootId],
  );

  const activeBranchId = useMemo(() => {
    if (!focusRootId) return null;
    return TREE_NODE_BY_ID.get(focusRootId)?.branch ?? null;
  }, [focusRootId]);

  const fitLayoutToViewport = (
    targetLayout: UpgradeTreeLayout,
    options?: {
      minZoom?: number;
      maxZoom?: number;
      pad?: number;
      targetZoom?: number;
      topHudOffset?: number;
    },
  ) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = options?.pad ?? 56;
    const topHud = options?.topHudOffset ?? 0;
    const usableH = Math.max(200, rect.height - pad - topHud);
    const usableW = Math.max(200, rect.width - pad);
    let z = options?.targetZoom;
    if (z === undefined) {
      const fitX = usableW / targetLayout.width;
      const fitY = usableH / targetLayout.height;
      const minZ = options?.minZoom ?? 0.24;
      const maxZ = options?.maxZoom ?? 0.96;
      z = Math.max(minZ, Math.min(maxZ, Number(Math.min(fitX, fitY).toFixed(3))));
    }
    const midX = options?.targetZoom !== undefined ? targetLayout.centerX : targetLayout.width / 2;
    const midY = options?.targetZoom !== undefined ? targetLayout.centerY : targetLayout.height / 2;
    setZoom(z);
    setPan({
      x: rect.width * 0.5 - midX * z,
      y: topHud + (rect.height - topHud) * 0.5 - midY * z,
    });
  };

  // Auto-frame cleanly whenever switching between Overview <-> Focus Mode or changing focus target/depth
  const lastFrameKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const key = `${focusRootId ?? 'overview'}:${focusDepth}`;
    if (lastFrameKeyRef.current === key) return;
    lastFrameKeyRef.current = key;
    if (focusedLayout) {
      fitLayoutToViewport(focusedLayout, {
        minZoom: 0.45,
        maxZoom: 1.0,
        pad: 48,
        topHudOffset: 54,
      });
    } else {
      fitLayoutToViewport(overviewLayout, {
        minZoom: 0.24,
        maxZoom: 0.76,
        pad: 48,
        topHudOffset: 10,
      });
    }
  }, [focusRootId, focusDepth, focusedLayout, overviewLayout]);

  const exitFocusMode = () => {
    setFocusRootId(null);
    setSelectedId(null);
  };

  /**
   * Smart tag-click behavior:
   * - Clicking a hub node focuses on it (showing direct parent + 1-2 levels of unlocks & hiding unrelated branches).
   * - Clicking the Parent tag in Focus Mode steps the Focus Window up one level.
   * - Clicking a leaf tag already inside the active Focus Window inspects it without collapsing its local cluster.
   * - Clicking a leaf tag from Overview focuses its parent so you see the leaf in clean local context.
   */
  const handleSelectTag = (nodeId: string, opts?: { forceFocus?: boolean }) => {
    const node = TREE_NODE_BY_ID.get(nodeId);
    if (!node) return;
    const hasChildren = (CHILDREN_COUNT_BY_ID.get(nodeId) ?? 0) > 0;

    if (opts?.forceFocus) {
      setFocusRootId(nodeId);
      setSelectedId(nodeId);
      return;
    }

    if (focusedLayout) {
      const role = focusedLayout.focusRoleById.get(nodeId);
      if (role === 'parent') {
        setFocusRootId(nodeId);
        setSelectedId(nodeId);
        return;
      }
      if (nodeId === focusRootId) {
        setSelectedId(nodeId);
        return;
      }
      if (hasChildren) {
        setFocusRootId(nodeId);
        setSelectedId(nodeId);
        return;
      }
      // Leaf inside current Focus Window: keep the cluster steady while inspecting this leaf
      if (role) {
        setSelectedId(nodeId);
        return;
      }
      // Leaf outside current Focus Window (e.g. clicked from Ready to Unlock Next)
      setFocusRootId(node.parentId ?? nodeId);
      setSelectedId(nodeId);
      return;
    }

    // Overview Mode -> enter clean Focus Window
    if (hasChildren) {
      setFocusRootId(nodeId);
      setSelectedId(nodeId);
    } else {
      setFocusRootId(node.parentId ?? nodeId);
      setSelectedId(nodeId);
    }
  };

  const toggleOverviewCollapse = (nodeId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const applyFrontierFocus = () => {
    const nextCollapsed = computeFrontierCollapsedIds(profile);
    setCollapsedIds(nextCollapsed);
    setFocusRootId(null);
    setSelectedId(null);
    const nextLayout = computeUpgradeTreeLayout(nextCollapsed);
    fitLayoutToViewport(nextLayout, { minZoom: 0.24, maxZoom: 0.76, pad: 48, topHudOffset: 10 });
  };

  const expandAll = () => {
    const empty = new Set<string>();
    setCollapsedIds(empty);
    setFocusRootId(null);
    setSelectedId(null);
    const nextLayout = computeUpgradeTreeLayout(empty);
    fitLayoutToViewport(nextLayout, { minZoom: 0.22, maxZoom: 0.72, pad: 48, topHudOffset: 10 });
  };

  const fitTree = () => {
    if (focusedLayout) {
      fitLayoutToViewport(focusedLayout, {
        minZoom: 0.45,
        maxZoom: 1.0,
        pad: 48,
        topHudOffset: 54,
      });
    } else {
      fitLayoutToViewport(overviewLayout, {
        minZoom: 0.22,
        maxZoom: 0.76,
        pad: 48,
        topHudOffset: 10,
      });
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

    // Automatically unfurl the newly unlocked children in Overview when completing a node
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
    if ((e.target as HTMLElement).closest('button, a')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  // Count how many direct children of each visible node are currently hidden (by collapse or Zoom LOD)
  const hiddenDescendantCountById = useMemo(() => {
    const map = new Map<string, number>();
    if (focusedLayout) {
      for (const [id, count] of focusedLayout.truncatedCountById.entries()) {
        map.set(id, count);
      }
      return map;
    }

    const visibleChildrenByParent = new Map<string, number>();
    for (const edge of layout.edges) {
      if (visibleNodeIds.has(edge.to)) {
        visibleChildrenByParent.set(edge.from, (visibleChildrenByParent.get(edge.from) ?? 0) + 1);
      }
    }

    for (const pos of layout.nodes) {
      if (!visibleNodeIds.has(pos.node.id)) continue;
      if (pos.directChildCount === 0) continue;
      const shownKids = visibleChildrenByParent.get(pos.node.id) ?? 0;
      if (collapsedIds.has(pos.node.id) || shownKids < pos.directChildCount) {
        map.set(pos.node.id, Math.max(pos.directChildCount - shownKids, pos.totalDescendantCount));
      }
    }
    return map;
  }, [focusedLayout, layout, visibleNodeIds, collapsedIds]);

  const lodTierLabel =
    zoomLodTier === 'macro'
      ? 'Branch Hubs'
      : zoomLodTier === 'mid'
        ? 'Frontier & Hubs'
        : 'All Levels';

  return (
    <div className="space-y-4">
      {/* Top Controls Bar */}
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
              Click any tag or branch to isolate its <strong>Parent + 1–2 unlock levels</strong>. Scroll to zoom (deeper layers fade in as you zoom closer) • Double-click to unlock • <kbd className="rounded border border-surface-700 bg-surface-900 px-1 py-0.5 text-[10px]">Esc</kbd> for all branches.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Frontier vs Full Tree Overview Mode */}
            <div className="flex items-center gap-1 rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
              <button
                type="button"
                onClick={applyFrontierFocus}
                className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                  !isFocusMode && collapsedIds.size > 0
                    ? 'bg-primary-500 font-semibold text-surface-950'
                    : 'text-surface-300 hover:text-surface-100'
                }`}
                title="Overview: collapse deep locked branches so your immediate next unlocks stand out"
              >
                <Focus className="h-3.5 w-3.5" />
                Frontier
              </button>
              <button
                type="button"
                onClick={expandAll}
                className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                  !isFocusMode && collapsedIds.size === 0
                    ? 'bg-primary-500 font-semibold text-surface-950'
                    : 'text-surface-300 hover:text-surface-100'
                }`}
                title="Overview: expand the full Spawn-to-Endgame constellation"
              >
                <Layers className="h-3.5 w-3.5" />
                Full Tree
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
                onClick={() => setZoom((z) => Math.max(0.22, Number((z - 0.1).toFixed(2))))}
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
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
                className="rounded p-1 text-surface-300 hover:bg-surface-800"
                title="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={fitTree}
                className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-surface-300 hover:bg-surface-800 hover:text-primary-200"
                title="Fit current view"
              >
                <Scan className="h-3.5 w-3.5" />
                Fit
              </button>
              <button
                type="button"
                onClick={() => fitLayoutToViewport(layout, { targetZoom: isFocusMode ? 0.86 : 0.72 })}
                className="rounded p-1 text-surface-300 hover:bg-surface-800"
                title="Reset center & readable zoom"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Branch Focus Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-surface-400 uppercase">
            Branches:
          </span>
          <button
            type="button"
            onClick={exitFocusMode}
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
              !isFocusMode
                ? 'border-primary-400 bg-primary-500/20 text-primary-200'
                : 'border-surface-700 bg-surface-950/80 text-surface-300 hover:border-primary-400 hover:text-primary-200'
            }`}
          >
            All Branches
          </button>
          {UPGRADE_BRANCHES.map((branch) => {
            const isActiveBranch = activeBranchId === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => {
                  if (focusRootId === branch.rootNodeId) {
                    exitFocusMode();
                  } else {
                    setFocusRootId(branch.rootNodeId);
                    setSelectedId(branch.rootNodeId);
                  }
                }}
                className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] transition ${
                  isActiveBranch
                    ? 'border-primary-400 bg-primary-500/20 font-semibold text-primary-100'
                    : 'border-surface-700/90 bg-surface-950/75 text-surface-200 hover:border-primary-400 hover:text-primary-200'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: branch.accent }}
                />
                {branch.label}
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
          {isFocusMode && (
            <button
              type="button"
              onClick={exitFocusMode}
              className="ml-auto font-semibold text-primary-300 underline-offset-2 hover:underline"
            >
              Exit focus (All Branches)
            </button>
          )}
        </div>
      </section>

      {/* Main Split: Branching Upgrade Tree Canvas + Inspector */}
      <div className="grid gap-4 xl:grid-cols-12">
        <div
          ref={viewportRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            handleMouseUp();
            setHoveredId(null);
          }}
          className={`osrs-panel relative h-[680px] overflow-hidden rounded-xl select-none xl:col-span-9 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            backgroundImage: 'radial-gradient(rgba(212, 155, 36, 0.08) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          {/* Floating Focus Window Breadcrumb & Depth Switcher */}
          {isFocusMode && (
            <div className="absolute top-3 right-3 left-3 z-40 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary-500/40 bg-surface-950/92 px-3 py-2 shadow-xl backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={exitFocusMode}
                  className="mr-1.5 flex items-center gap-1 rounded-md border border-surface-700 bg-surface-900 px-2 py-1 text-[11px] font-semibold text-primary-200 hover:border-primary-400"
                >
                  <ArrowLeft className="h-3 w-3" />
                  All Branches
                </button>
                {focusTrail.map((crumb, idx) => {
                  const isCurrent = crumb.id === focusRootId;
                  return (
                    <span key={crumb.id} className="flex items-center gap-1">
                      {idx > 0 && <ChevronRight className="h-3 w-3 text-surface-500" />}
                      <button
                        type="button"
                        onClick={() => {
                          setFocusRootId(crumb.id);
                          setSelectedId(crumb.id);
                        }}
                        className={`rounded px-1.5 py-0.5 text-[11px] transition ${
                          isCurrent
                            ? 'bg-primary-500/20 font-bold text-primary-200'
                            : 'text-surface-300 hover:bg-surface-800 hover:text-primary-200'
                        }`}
                      >
                        {crumb.shortLabel}
                      </button>
                    </span>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-surface-400">Levels Ahead:</span>
                <div className="flex rounded-md border border-surface-700 bg-surface-900 p-0.5">
                  {(
                    [
                      { value: 1 as FocusDepth, label: '+1' },
                      { value: 2 as FocusDepth, label: '+2' },
                      { value: 'all' as FocusDepth, label: 'All' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setFocusDepth(opt.value)}
                      className={`rounded px-2 py-0.5 font-semibold transition ${
                        focusDepth === opt.value
                          ? 'bg-primary-500 text-surface-950'
                          : 'text-surface-300 hover:text-surface-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Floating Zoom Detail HUD (Overview Mode) */}
          {!isFocusMode && (
            <div className="absolute bottom-3 left-3 z-40 flex flex-wrap items-center gap-2 rounded-lg border border-surface-700/80 bg-surface-950/90 px-3 py-1.5 text-[11px] text-surface-300 shadow-lg backdrop-blur-md">
              <span className="flex items-center gap-1.5 font-semibold text-primary-200">
                <Eye className="h-3.5 w-3.5 text-primary-400" />
                Zoom Detail: {zoomLodEnabled ? lodTierLabel : 'All Levels (Manual)'}
              </span>
              {zoomLodEnabled && lodHiddenCount > 0 && (
                <span className="text-surface-400">
                  • {lodHiddenCount} deeper tags tucked (zoom in or click any tag)
                </span>
              )}
              <button
                type="button"
                onClick={() => setZoomLodEnabled((v) => !v)}
                className={`ml-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold transition ${
                  zoomLodEnabled
                    ? 'border-primary-500/50 bg-primary-500/15 text-primary-200 hover:bg-primary-500/25'
                    : 'border-surface-700 bg-surface-900 text-surface-400 hover:text-surface-200'
                }`}
              >
                Auto-Declutter: {zoomLodEnabled ? 'On' : 'Off'}
              </button>
            </div>
          )}

          {/* Active Kind Filter Pill */}
          {kindFilter !== 'all' && (
            <div className="absolute right-3 bottom-3 z-40 flex items-center gap-2 rounded-lg border border-primary-500/40 bg-surface-950/90 px-3 py-1.5 text-[11px] text-primary-200 shadow-lg backdrop-blur-md">
              <span>
                Showing <strong>{visibleNodeIds.size}</strong> {kindFilter} tags
              </span>
              <button
                type="button"
                onClick={() => setKindFilter('all')}
                className="underline hover:text-primary-100"
              >
                Show all
              </button>
            </div>
          )}

          <div
            style={{
              width: layout.width,
              height: layout.height,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
            }}
            className="relative"
          >
            {/* Concentric Progression Aura Rings & Organic Radial Branch Curves */}
            <svg
              width={layout.width}
              height={layout.height}
              className="pointer-events-none absolute inset-0"
            >
              {/* Soft elliptical constellation rings around center node */}
              {layout.ringRadii.map((radius, idx) => (
                <ellipse
                  key={`ring-${idx}`}
                  cx={layout.centerX}
                  cy={layout.centerY}
                  rx={radius * (isFocusMode ? 1.22 : 1.28)}
                  ry={radius}
                  fill="none"
                  stroke="#d49b24"
                  strokeOpacity={isFocusMode ? 0.1 : 0.075}
                  strokeWidth={1.5}
                  strokeDasharray="6 10"
                />
              ))}

              {/* Soft golden radial glow behind center node */}
              <circle
                cx={layout.centerX}
                cy={layout.centerY}
                r={isFocusMode ? 125 : 150}
                fill="#d49b24"
                fillOpacity={0.065}
              />

              {/* Primary Tree Branches (only edges whose endpoints are both visible) */}
              {layout.edges.map((edge) => {
                if (!visibleNodeIds.has(edge.from) || !visibleNodeIds.has(edge.to)) return null;
                const from = resolvedMap.get(edge.from);
                const to = resolvedMap.get(edge.to);
                if (!from || !to) return null;

                const x1 = from.pos.cx;
                const y1 = from.pos.cy;
                const x2 = to.pos.cx;
                const y2 = to.pos.cy;

                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;
                const vx = x2 - x1;
                const vy = y2 - y1;
                const bend = (to.node.id.length % 2 === 0 ? 1 : -1) * 0.14;
                const ctrlX = midX - vy * bend;
                const ctrlY = midY + vx * bend;
                const path = `M ${x1} ${y1} Q ${ctrlX} ${ctrlY}, ${x2} ${y2}`;

                const isHoverPath =
                  hoveredId !== null &&
                  activeNodes.has(edge.from) &&
                  activeNodes.has(edge.to) &&
                  ((ancestors.has(edge.from) &&
                    (ancestors.has(edge.to) || edge.to === hoveredId)) ||
                    (descendants.has(edge.to) &&
                      (descendants.has(edge.from) || edge.from === hoveredId)));

                const isParentIncoming =
                  focusedLayout?.focusRoleById.get(edge.from) === 'parent' &&
                  edge.to === focusedLayout.focusRootId;

                const bothDone = from.state === 'completed' && to.state === 'completed';
                const frontierEdge =
                  from.state === 'completed' &&
                  (to.state === 'unlockable' || to.state === 'in_progress');
                const branchColor = BRANCH_ACCENT.get(to.node.branch) ?? '#7c6850';

                let stroke = branchColor;
                let strokeWidth = isFocusMode ? 2.2 : 1.75;
                let opacity = hoveredId ? 0.14 : isFocusMode ? 0.55 : 0.34;

                if (bothDone) {
                  stroke = '#22b058';
                  strokeWidth = 2.8;
                  opacity = hoveredId ? (isHoverPath ? 1 : 0.2) : 0.88;
                } else if (frontierEdge) {
                  stroke = '#f0c654';
                  strokeWidth = 2.6;
                  opacity = hoveredId ? (isHoverPath ? 1 : 0.24) : 0.94;
                }

                if (isHoverPath || isParentIncoming) {
                  stroke = bothDone ? '#45ca76' : '#f0c654';
                  strokeWidth = 3.2;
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
                    strokeDasharray={isParentIncoming ? '7 5' : undefined}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Cross-branch secondary prerequisites (drawn when both endpoints are currently visible) */}
              {hoveredId &&
                (TREE_NODE_BY_ID.get(hoveredId)?.crossLinks ?? []).map((srcId) => {
                  if (!visibleNodeIds.has(srcId) || !visibleNodeIds.has(hoveredId)) return null;
                  const from = resolvedMap.get(srcId);
                  const to = resolvedMap.get(hoveredId);
                  if (!from || !to) return null;
                  const x1 = from.pos.cx;
                  const y1 = from.pos.cy;
                  const x2 = to.pos.cx;
                  const y2 = to.pos.cy;
                  const ctrlX = (x1 + x2) / 2 - (y2 - y1) * 0.18;
                  const ctrlY = (y1 + y2) / 2 + (x2 - x1) * 0.18;
                  const path = `M ${x1} ${y1} Q ${ctrlX} ${ctrlY}, ${x2} ${y2}`;
                  return (
                    <path
                      key={`cross:${srcId}->${hoveredId}`}
                      d={path}
                      fill="none"
                      stroke={from.state === 'completed' ? '#45ca76' : '#f0c654'}
                      strokeWidth={2.2}
                      strokeOpacity={0.9}
                      strokeDasharray="7 6"
                      strokeLinecap="round"
                    />
                  );
                })}
            </svg>

            {/* Visible Upgrade Tree Tags (Hidden/LOD-culled/unrelated nodes are NOT rendered) */}
            {resolvedList.map((meta) => {
              const { pos, node } = meta;
              if (!visibleNodeIds.has(node.id)) return null;

              const isRoot = node.parentId === null;
              const focusRole = focusedLayout?.focusRoleById.get(node.id);
              const isFocusCenter = focusRole === 'focus';
              const isFocusParent = focusRole === 'parent';
              const isSelected = selectedId === node.id;
              const isPinned = profile.pinnedGoalId === node.refId;
              const isCollapsed = collapsedIds.has(node.id);
              const hiddenCount = hiddenDescendantCountById.get(node.id) ?? 0;
              const inHoverLineage = !hoveredId || activeNodes.has(node.id);
              const branchColor = BRANCH_ACCENT.get(node.branch) ?? '#d49b24';

              const stateClasses =
                isRoot || isFocusCenter
                  ? 'border-primary-300 bg-primary-950/95 text-primary-100 shadow-[0_0_32px_rgba(229,177,52,0.45)]'
                  : meta.state === 'completed'
                    ? 'border-success-500/85 bg-success-950/90 text-success-50 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                    : meta.state === 'in_progress'
                      ? 'border-warning-400 bg-warning-950/90 text-warning-50 shadow-[0_0_22px_rgba(245,158,11,0.36)]'
                      : meta.state === 'unlockable'
                        ? 'border-primary-400 bg-surface-900 text-primary-50 shadow-[0_0_24px_rgba(229,177,52,0.36)]'
                        : meta.state === 'almost_ready'
                          ? 'border-warning-700/75 bg-surface-900/95 text-surface-100'
                          : 'border-surface-700/75 bg-surface-950/92 text-surface-400';

              const topTagLabel = isFocusParent
                ? '↑ Parent'
                : isFocusCenter
                  ? 'Focused Tag'
                  : (node.unlockTag ?? node.kind);

              // Position +N expand/collapse bud cleanly along the outward radial angle
              const budAngle = isFocusParent ? Math.PI : pos.angle;
              const budLeft = layout.nodeW / 2 + Math.cos(budAngle) * (layout.nodeW / 2 + 8);
              const budTop = layout.nodeH / 2 + Math.sin(budAngle) * (layout.nodeH / 2 + 8);

              const showBud = isFocusMode
                ? !isFocusParent && hiddenCount > 0
                : pos.directChildCount > 0 && !isRoot && (hiddenCount > 0 || !isCollapsed);

              return (
                <div
                  key={node.id}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: layout.nodeW,
                    height: layout.nodeH,
                  }}
                  className={`absolute transition duration-150 ${
                    isSelected || isFocusCenter ? 'z-30' : isRoot ? 'z-20' : 'z-10 hover:z-20'
                  } ${inHoverLineage ? 'opacity-100' : 'opacity-45'}`}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                    onClick={() => handleSelectTag(node.id)}
                    onDoubleClick={() => handleToggleNodeCompletion(meta)}
                    className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-full border px-4 py-1.5 text-left transition hover:scale-[1.05] ${stateClasses} ${
                      pos.isKeystone || isRoot || isFocusCenter ? 'border-2' : ''
                    } ${
                      isFocusParent ? 'border-dashed' : ''
                    } ${
                      isSelected
                        ? 'ring-2 ring-primary-300 ring-offset-2 ring-offset-surface-950'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="flex items-center gap-1 text-[9px] font-bold tracking-wider uppercase"
                        style={{
                          color: isRoot || isFocusCenter || isFocusParent ? '#f6dc8d' : branchColor,
                        }}
                      >
                        <KindIcon kind={node.kind} />
                        {topTagLabel}
                      </span>
                      <span className="flex items-center gap-1">
                        {isPinned && <Pin className="h-3 w-3 text-primary-300" />}
                        {meta.state === 'completed' && !isRoot && (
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
                      <span className="truncate font-display text-[11px] font-bold leading-tight">
                        {node.shortLabel}
                      </span>
                      {pos.directChildCount >= 2 && !isRoot && !isFocusParent && (
                        <span className="shrink-0 rounded-full bg-surface-950/75 px-1.5 py-0.5 text-[9px] font-bold text-primary-300">
                          +{pos.directChildCount}
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Outward-facing Expand / Focus Deeper Bud */}
                  {showBud && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isFocusMode || hiddenCount > 0) {
                          // Stepping into a node with tucked descendants focuses cleanly onto it
                          if (isFocusMode) {
                            handleSelectTag(node.id, { forceFocus: true });
                          } else if (isCollapsed) {
                            toggleOverviewCollapse(node.id);
                          } else {
                            // Hidden by Zoom LOD -> open Focus Window on this hub!
                            handleSelectTag(node.id, { forceFocus: true });
                          }
                        } else {
                          toggleOverviewCollapse(node.id);
                        }
                      }}
                      style={{
                        left: budLeft,
                        top: budTop,
                      }}
                      title={
                        hiddenCount > 0
                          ? `Inspect ${hiddenCount} more unlocks behind ${node.shortLabel}`
                          : `Collapse branch behind ${node.shortLabel}`
                      }
                      className={`absolute z-30 flex h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border px-1.5 text-[10px] font-bold shadow-lg transition ${
                        hiddenCount > 0
                          ? 'border-primary-300 bg-primary-500 text-surface-950 hover:scale-110'
                          : 'border-surface-600 bg-surface-900 text-surface-300 hover:border-primary-400 hover:text-primary-200'
                      }`}
                    >
                      {hiddenCount > 0 ? (
                        <span className="flex items-center gap-0.5">
                          <Plus className="h-2.5 w-2.5" />
                          {hiddenCount}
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
        </div>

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

              {/* What Unlocked This, Cross-Branch Prereqs, & What This Unlocks */}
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
                          onClick={() => handleSelectTag(p.id, { forceFocus: true })}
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
                            onClick={() => handleSelectTag(cid, { forceFocus: true })}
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
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-surface-400 uppercase">
                        Directly Unlocks ({selectedChildren.length})
                      </span>
                      {focusRootId !== selectedMeta.node.id && (
                        <button
                          type="button"
                          onClick={() => handleSelectTag(selectedMeta.node.id, { forceFocus: true })}
                          className="text-[11px] font-semibold text-primary-300 hover:underline"
                        >
                          Focus here
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedChildren.map(({ node: c, completed }) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectTag(c.id)}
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
                Your OSRS Upgrade Tree
              </p>
              <p className="mt-1.5 max-w-xs leading-relaxed">
                Click any tag or branch pill to isolate its <strong>Parent + 1–2 unlock levels</strong> with zero background clutter. Zoom in on the overview to reveal deeper tiers naturally.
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
                  onClick={() => handleSelectTag(m.node.id)}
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


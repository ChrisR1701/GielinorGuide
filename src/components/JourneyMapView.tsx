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
  ChevronLeft,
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
  Star,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { BOSSES } from '../data/bosses';
import { GEAR_ITEMS } from '../data/gear';
import {
  computeStageTreeLayout,
  getNodeProgressionStage,
  PROGRESSION_STAGES,
  UPGRADE_TREE_NODES,
  type JourneyNodeKind,
  type PositionedTreeNode,
  type ProgressionStageId,
  type StageTreeLayout,
  type UpgradeTreeNodeDef,
} from '../data/journey';
import { ACCOUNT_MILESTONES } from '../data/milestones';
import { DIARIES, QUESTS } from '../data/quests';
import { evaluateRequirements, isMilestoneCompleted } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';
import type { AccountProfile, MissingSkill } from '../types/osrs';

type ActiveStageView = 'overview' | ProgressionStageId;

const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
const DIARY_BY_ID = new Map(DIARIES.map((d) => [d.id, d]));
const GEAR_BY_ID = new Map(GEAR_ITEMS.map((g) => [g.id, g]));
const BOSS_BY_ID = new Map(BOSSES.map((b) => [b.id, b]));
const MILESTONE_BY_ID = new Map(ACCOUNT_MILESTONES.map((m) => [m.id, m]));
const TREE_NODE_BY_ID = new Map(UPGRADE_TREE_NODES.map((n) => [n.id, n]));
const STAGE_BY_ID = new Map(PROGRESSION_STAGES.map((s) => [s.id, s]));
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

function computeFrontierCollapsedIds(profile: AccountProfile, stageId: ProgressionStageId): Set<string> {
  const completedSet = new Set(
    UPGRADE_TREE_NODES.filter((n) => isNodeCompleted(n, profile)).map((n) => n.id),
  );
  const stageNodes = UPGRADE_TREE_NODES.filter((n) => getNodeProgressionStage(n.id) === stageId);
  const stageIds = new Set(stageNodes.map((n) => n.id));
  const collapsed = new Set<string>();

  const hasCompletedIntraDescendant = (id: string): boolean => {
    for (const k of CHILDREN_BY_ID.get(id) ?? []) {
      if (!stageIds.has(k.id)) continue;
      if (completedSet.has(k.id) || hasCompletedIntraDescendant(k.id)) return true;
    }
    return false;
  };

  for (const n of stageNodes) {
    if (n.parentId === null) continue;
    const intraKids = (CHILDREN_BY_ID.get(n.id) ?? []).filter((k) => stageIds.has(k.id));
    if (intraKids.length === 0) continue;
    if (!completedSet.has(n.id) && !hasCompletedIntraDescendant(n.id)) {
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

  const [activeStage, setActiveStage] = useState<ActiveStageView>('overview');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<'all' | JourneyNodeKind>('all');
  const [zoom, setZoom] = useState(0.86);
  const [pan, setPan] = useState({ x: 32, y: 24 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const dragMovedRef = useRef(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  zoomRef.current = zoom;
  panRef.current = pan;

  // Non-passive cursor-centered scroll-wheel zoom when viewing a Stage Tree
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || activeStage === 'overview') return;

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
  }, [activeStage]);

  // Press Escape to clear selection cleanly (stays in current stage)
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

  // Global node metadata map (used for stage cards, Ready Next pills, and Inspector)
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

  // Per-stage progress stats & auto-detected "Current Stage" for the account
  const stageStats = useMemo(() => {
    return PROGRESSION_STAGES.map((stage) => {
      const nodes = UPGRADE_TREE_NODES.filter(
        (n) => n.parentId !== null && getNodeProgressionStage(n.id) === stage.id,
      );
      const completed = nodes.filter((n) => completedSet.has(n.id)).length;
      const ready = nodes
        .map((n) => globalMetaById.get(n.id)!)
        .filter((m) => m.state === 'unlockable' || m.state === 'in_progress');
      const pct = Math.round((completed / Math.max(1, nodes.length)) * 100);
      return {
        stage,
        total: nodes.length,
        completed,
        pct,
        ready,
      };
    });
  }, [completedSet, globalMetaById]);

  // Earliest stage where the player still has meaningful progress left (< 80% done or has ready unlocks)
  const currentStageId: ProgressionStageId = useMemo(() => {
    const withReady = stageStats.find((s) => s.pct < 80 && s.ready.length > 0);
    if (withReady) return withReady.stage.id;
    const incomplete = stageStats.find((s) => s.completed < s.total);
    return incomplete ? incomplete.stage.id : 'endgame';
  }, [stageStats]);

  const totalNonRoot = UPGRADE_TREE_NODES.length - 1;
  const totalCompleted = UPGRADE_TREE_NODES.filter(
    (n) => n.parentId !== null && completedSet.has(n.id),
  ).length;
  const completionPct = Math.round((totalCompleted / totalNonRoot) * 100);

  // Active stage tree layout (null when on Roadmap Overview)
  const stageLayout: StageTreeLayout | null = useMemo(() => {
    if (activeStage === 'overview') return null;
    return computeStageTreeLayout(activeStage, collapsedIds);
  }, [activeStage, collapsedIds]);

  const stageResolvedMap = useMemo(() => {
    const map = new Map<string, ResolvedTreeNodeMeta>();
    if (!stageLayout) return map;
    for (const pos of stageLayout.nodes) {
      map.set(pos.node.id, resolveTreeNodeMeta(pos, profile, completedSet));
    }
    return map;
  }, [stageLayout, profile, completedSet]);

  const stageResolvedList = useMemo(
    () => Array.from(stageResolvedMap.values()),
    [stageResolvedMap],
  );

  const highlightId = selectedId ?? hoveredId;
  const { ancestors, descendants, activeNodes } = useMemo(
    () => getLineageSets(highlightId),
    [highlightId],
  );

  const selectedMeta = useMemo(() => {
    if (!selectedId) return null;
    return stageResolvedMap.get(selectedId) ?? globalMetaById.get(selectedId) ?? null;
  }, [selectedId, stageResolvedMap, globalMetaById]);

  const selectedChildren = useMemo(() => {
    if (!selectedId) return [];
    return (CHILDREN_BY_ID.get(selectedId) ?? []).map((child) => ({
      node: child,
      completed: completedSet.has(child.id),
      stage: STAGE_BY_ID.get(getNodeProgressionStage(child.id))!,
    }));
  }, [selectedId, completedSet]);

  const fitStageToViewport = (targetLayout: StageTreeLayout, targetZoom?: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padX = 48;
    const padY = 64;
    const topHud = 44;
    let z = targetZoom;
    if (z === undefined) {
      const fitX = (rect.width - padX) / targetLayout.width;
      const fitY = (rect.height - padY - topHud) / targetLayout.height;
      z = Math.max(0.46, Math.min(0.98, Number(Math.min(fitX, fitY).toFixed(3))));
    }
    setZoom(z);
    setPan({
      x: Math.round(rect.width * 0.5 - (targetLayout.width / 2) * z),
      y: Math.round(topHud + (rect.height - topHud) * 0.5 - (targetLayout.height / 2) * z),
    });
  };

  // Auto-fit ONLY when entering a new Stage (never when clicking tags inside the Stage!)
  const lastFittedStageRef = useRef<string | null>(null);
  useEffect(() => {
    if (activeStage === 'overview') {
      lastFittedStageRef.current = null;
      return;
    }
    if (!stageLayout || lastFittedStageRef.current === activeStage) return;
    lastFittedStageRef.current = activeStage;
    fitStageToViewport(stageLayout);
  }, [activeStage, stageLayout]);

  const openStage = (stageId: ProgressionStageId, selectNodeId?: string) => {
    setActiveStage(stageId);
    setSelectedId(selectNodeId ?? null);
    setHoveredId(null);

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
    const targetStage = getNodeProgressionStage(node.id);
    if (activeStage !== targetStage) {
      openStage(targetStage, nodeId);
      return;
    }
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
    if (activeStage === 'overview') return;
    const nextCollapsed = computeFrontierCollapsedIds(profile, activeStage);
    setCollapsedIds(nextCollapsed);
    const nextLayout = computeStageTreeLayout(activeStage, nextCollapsed);
    fitStageToViewport(nextLayout);
  };

  const expandFullStage = () => {
    if (activeStage === 'overview') return;
    const empty = new Set<string>();
    setCollapsedIds(empty);
    const nextLayout = computeStageTreeLayout(activeStage, empty);
    fitStageToViewport(nextLayout);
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
    if (activeStage === 'overview') return;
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
      setSelectedId(null);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const hasCollapsedInActiveStage = useMemo(() => {
    if (activeStage === 'overview') return false;
    return UPGRADE_TREE_NODES.some(
      (n) => getNodeProgressionStage(n.id) === activeStage && collapsedIds.has(n.id),
    );
  }, [activeStage, collapsedIds]);

  const activeStageIndex =
    activeStage === 'overview'
      ? -1
      : PROGRESSION_STAGES.findIndex((s) => s.id === activeStage);
  const prevStage = activeStageIndex > 0 ? PROGRESSION_STAGES[activeStageIndex - 1] : null;
  const nextStage =
    activeStageIndex >= 0 && activeStageIndex < PROGRESSION_STAGES.length - 1
      ? PROGRESSION_STAGES[activeStageIndex + 1]
      : null;

  return (
    <div className="space-y-4">
      {/* Top Controls & Game-Stage Switcher */}
      <section className="osrs-panel rounded-xl p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-primary-200">
                OSRS Progression Tree
              </h2>
              <span className="badge preset-tonal-success text-[11px] font-semibold">
                {totalCompleted}/{totalNonRoot} Unlocked ({completionPct}%)
              </span>
              <span className="badge preset-filled-primary-500 text-[11px] font-bold">
                {globalFrontierNodes.length} Ready to Unlock
              </span>
            </div>
            <p className="text-xs text-surface-400">
              {activeStage === 'overview'
                ? 'Follow your account stage-by-stage from Fresh Spawn to Grandmaster. Pick your current stage below to see exactly what unlocks what next.'
                : 'Click any tag to inspect its requirements and highlight its progression path • Double-click to unlock • Scroll to zoom • Drag to pan.'}
            </p>
          </div>

          {/* Stage-Specific Controls (only shown when inside a Stage Tree) */}
          {activeStage !== 'overview' && stageLayout && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Full Stage vs Frontier Only */}
              <div className="flex items-center gap-1 rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={expandFullStage}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                    !hasCollapsedInActiveStage
                      ? 'bg-primary-500 font-semibold text-surface-950'
                      : 'text-surface-300 hover:text-surface-100'
                  }`}
                  title="Show every unlock in this progression stage"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Full Stage
                </button>
                <button
                  type="button"
                  onClick={applyFrontierFolding}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                    hasCollapsedInActiveStage
                      ? 'bg-primary-500 font-semibold text-surface-950'
                      : 'text-surface-300 hover:text-surface-100'
                  }`}
                  title="Fold deeper locked chains behind +N buds"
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
                  onClick={() => fitStageToViewport(stageLayout)}
                  className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-surface-300 hover:bg-surface-800 hover:text-primary-200"
                  title="Fit stage tree to viewport"
                >
                  <Scan className="h-3.5 w-3.5" />
                  Fit
                </button>
                <button
                  type="button"
                  onClick={() => fitStageToViewport(stageLayout, 0.92)}
                  className="rounded p-1 text-surface-300 hover:bg-surface-800"
                  title="Reset zoom to ~92%"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Progression Stage Stepper Tabs */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveStage('overview');
              setSelectedId(null);
              setHoveredId(null);
            }}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
              activeStage === 'overview'
                ? 'border-primary-400 bg-primary-500 text-surface-950'
                : 'border-surface-700 bg-surface-950/80 text-surface-200 hover:border-primary-400 hover:text-primary-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Stage Roadmap
          </button>

          {stageStats.map(({ stage, completed, total }) => {
            const isActive = activeStage === stage.id;
            const isCurrent = currentStageId === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => openStage(stage.id)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition ${
                  isActive
                    ? 'border-primary-400 bg-primary-500/20 font-semibold text-primary-100 shadow-sm'
                    : isCurrent
                      ? 'border-primary-500/60 bg-surface-950/90 text-primary-200 hover:border-primary-400'
                      : 'border-surface-700/90 bg-surface-950/75 text-surface-200 hover:border-primary-400 hover:text-primary-200'
                }`}
              >
                <span
                  className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-surface-950"
                  style={{ backgroundColor: stage.accent }}
                >
                  {stage.order}
                </span>
                <span>{stage.shortLabel}</span>
                {isCurrent && <Star className="h-3 w-3 fill-primary-400 text-primary-400" />}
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
            <span className="h-2.5 w-2.5 rounded-full bg-surface-600" /> Locked Behind Prereq / Stats
          </span>
          <span className="flex items-center gap-1 text-primary-300/90">
            <Star className="h-3 w-3 fill-primary-400 text-primary-400" /> Your Current Stage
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

      {/* Main Split: 6-Stage Roadmap Overview OR Dedicated Stage Progression Tree + Inspector */}
      <div className="grid gap-4 xl:grid-cols-12">
        {activeStage === 'overview' ? (
          /* ===================== 6-STAGE PROGRESSION ROADMAP OVERVIEW ===================== */
          <div
            className="osrs-panel relative flex min-h-[640px] flex-col justify-between overflow-hidden rounded-xl p-5 xl:col-span-9"
            style={{
              backgroundImage: 'radial-gradient(rgba(212, 155, 36, 0.08) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Header Strip inside Roadmap */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-surface-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary-400/70 bg-primary-950/90 text-primary-300 shadow-[0_0_20px_rgba(229,177,52,0.28)]">
                  <Crown className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-primary-200">
                    Spawn → Grandmaster Progression Roadmap
                  </div>
                  <div className="text-[11px] text-surface-400">
                    Each stage contains 14–21 curated unlocks chained in natural order so you always know what to tackle next.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openStage(currentStageId)}
                className="btn btn-sm preset-filled-primary-500 gap-1.5 text-xs font-bold"
              >
                <Star className="h-3.5 w-3.5" />
                Jump to {STAGE_BY_ID.get(currentStageId)?.label}
              </button>
            </div>

            {/* 2x3 Stepped Progression Grid (Stages 1 -> 2 -> 3, then 4 -> 5 -> 6) */}
            <div className="grid flex-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stageStats.map(({ stage, completed, total, pct, ready }) => {
                const isCurrent = currentStageId === stage.id;
                const isDone = completed === total && total > 0;
                return (
                  <div
                    key={stage.id}
                    onClick={() => openStage(stage.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openStage(stage.id);
                      }
                    }}
                    className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 shadow-lg transition hover:-translate-y-0.5 ${
                      isCurrent
                        ? 'border-primary-400 bg-primary-950/35 shadow-[0_0_28px_rgba(229,177,52,0.2)]'
                        : isDone
                          ? 'border-success-600/70 bg-success-950/25 hover:border-success-400'
                          : 'border-surface-700/90 bg-surface-950/92 hover:border-primary-400/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold text-surface-950 shadow-sm"
                            style={{ backgroundColor: stage.accent }}
                          >
                            {stage.order}
                          </span>
                          <div>
                            <h3 className="font-display text-sm font-bold text-surface-50 group-hover:text-primary-200">
                              {stage.label}
                            </h3>
                            <div className="text-[10px] font-medium text-surface-400">
                              {stage.combatRange}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {isCurrent && (
                            <span className="badge preset-filled-primary-500 gap-1 text-[9px] font-bold uppercase">
                              <Star className="h-2.5 w-2.5 fill-current" />
                              Your Stage
                            </span>
                          )}
                          <span className="rounded-full bg-surface-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-surface-300">
                            {completed}/{total}
                          </span>
                        </div>
                      </div>

                      <p className="mt-2.5 text-[11px] leading-relaxed text-surface-300">
                        {stage.summary}
                      </p>

                      {/* Stage Progress Bar */}
                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-[10px] text-surface-400">
                          <span>Stage Completion</span>
                          <span className="font-mono font-semibold text-surface-200">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-800">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: isDone ? '#22b058' : stage.accent,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Ready Unlocks Preview + Open CTA */}
                    <div className="mt-3.5 border-t border-surface-800/80 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {ready.length > 0 ? (
                            ready.slice(0, 2).map((m) => (
                              <button
                                key={m.node.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openStage(stage.id, m.node.id);
                                }}
                                className="badge preset-tonal-primary max-w-[140px] truncate text-[10px] hover:preset-filled-primary-500"
                                title={`Jump straight to ${m.title}`}
                              >
                                {m.node.shortLabel}
                              </button>
                            ))
                          ) : (
                            <span className="text-[10px] text-surface-500">
                              {isDone
                                ? 'All unlocks complete!'
                                : 'Complete earlier stage prereqs'}
                            </span>
                          )}
                        </div>

                        <span className="ml-auto flex items-center gap-0.5 text-[11px] font-semibold text-primary-300 transition group-hover:translate-x-0.5">
                          Open <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Progression Flow Footer */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-surface-800/80 pt-3 text-[11px] text-surface-400">
              {PROGRESSION_STAGES.map((stage, idx) => (
                <span key={stage.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openStage(stage.id)}
                    className={`flex items-center gap-1 rounded px-1.5 py-0.5 transition hover:text-primary-200 ${
                      currentStageId === stage.id ? 'font-bold text-primary-300' : ''
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: stage.accent }}
                    />
                    {stage.shortLabel}
                  </button>
                  {idx < PROGRESSION_STAGES.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-surface-600" />
                  )}
                </span>
              ))}
            </div>
          </div>
        ) : (
          /* ===================== DEDICATED PER-STAGE PROGRESSION TREE ===================== */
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
            {/* Compact Top Stage Navigation Bar inside Canvas */}
            {stageLayout && (
              <div className="absolute top-3 right-3 left-3 z-30 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-surface-700/90 bg-surface-950/92 px-3 py-1.5 text-xs shadow-lg backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStage('overview');
                      setSelectedId(null);
                    }}
                    className="flex items-center gap-1 rounded border border-surface-700 bg-surface-900 px-2 py-0.5 text-[11px] font-semibold text-primary-200 hover:border-primary-400"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    Roadmap
                  </button>
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full font-display text-[11px] font-bold text-surface-950"
                    style={{ backgroundColor: stageLayout.stage.accent }}
                  >
                    {stageLayout.stage.order}
                  </span>
                  <span className="font-display font-bold text-surface-100">
                    {stageLayout.stage.label}
                  </span>
                  <span className="hidden text-[11px] text-surface-400 sm:inline">
                    • {stageLayout.stage.combatRange} ({stageLayout.nodes.length} unlocks)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {prevStage && (
                    <button
                      type="button"
                      onClick={() => openStage(prevStage.id)}
                      className="flex items-center gap-0.5 rounded border border-surface-700 bg-surface-900 px-2 py-0.5 text-[11px] text-surface-300 hover:border-primary-400 hover:text-primary-200"
                    >
                      <ChevronLeft className="h-3 w-3" />
                      {prevStage.shortLabel}
                    </button>
                  )}
                  {nextStage && (
                    <button
                      type="button"
                      onClick={() => openStage(nextStage.id)}
                      className="flex items-center gap-0.5 rounded border border-surface-700 bg-surface-900 px-2 py-0.5 text-[11px] text-primary-200 hover:border-primary-400"
                    >
                      {nextStage.shortLabel}
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {stageLayout && (
              <div
                style={{
                  width: stageLayout.width,
                  height: stageLayout.height,
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                }}
                className="relative"
              >
                {/* Smooth Organic S-Curves Connecting Progression Unlocks */}
                <svg
                  width={stageLayout.width}
                  height={stageLayout.height}
                  className="pointer-events-none absolute inset-0"
                >
                  {stageLayout.edges.map((edge) => {
                    const from = stageResolvedMap.get(edge.from);
                    const to = stageResolvedMap.get(edge.to);
                    if (!from || !to) return null;

                    const x1 = from.pos.x + stageLayout.nodeW;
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

                    let stroke = stageLayout.stage.accent;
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

                  {/* Secondary links if both endpoints live in this stage */}
                  {highlightId &&
                    (TREE_NODE_BY_ID.get(highlightId)?.crossLinks ?? []).map((srcId) => {
                      const from = stageResolvedMap.get(srcId);
                      const to = stageResolvedMap.get(highlightId);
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

                {/* Crisp Stage Unlock Pills (Zero Teleporting on Click!) */}
                {stageResolvedList.map((meta) => {
                  const { pos, node } = meta;
                  const isRoot = node.parentId === null;
                  const isSelected = selectedId === node.id;
                  const isPinned = profile.pinnedGoalId === node.refId;
                  const isCollapsed = collapsedIds.has(node.id);
                  const matchesFilter = kindFilter === 'all' || node.kind === kindFilter;
                  const inLineage = !highlightId || activeNodes.has(node.id);
                  const dimmed = !matchesFilter || !inLineage;
                  const incoming = stageLayout.incomingFromById.get(node.id);
                  const outgoingNext = stageLayout.outgoingNextStageById.get(node.id) ?? [];

                  const stateClasses = isRoot
                    ? 'border-primary-300 bg-primary-950/95 text-primary-100 shadow-[0_0_28px_rgba(229,177,52,0.42)]'
                    : meta.state === 'completed'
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
                        width: stageLayout.nodeW,
                        height: stageLayout.nodeH,
                      }}
                      className={`absolute transition-opacity duration-150 ${
                        isSelected ? 'z-30' : isRoot ? 'z-20' : 'z-10 hover:z-20'
                      } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                    >
                      {/* Subtle incoming prereq pill from an earlier stage */}
                      {incoming && incoming.parentNode.id !== 'lumbridge-spawn' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            jumpToNode(incoming.parentNode.id);
                          }}
                          title={`Requires ${incoming.parentNode.shortLabel} from Stage ${incoming.parentStage.order} (${incoming.parentStage.label})`}
                          className="absolute -top-4 left-3 z-20 flex items-center gap-1 rounded-full border border-surface-700/80 bg-surface-950/95 px-2 py-0.5 text-[9px] font-medium text-surface-400 hover:border-primary-400 hover:text-primary-200"
                        >
                          <span>←</span>
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor: completedSet.has(incoming.parentNode.id)
                                ? '#22b058'
                                : incoming.parentStage.accent,
                            }}
                          />
                          <span className="max-w-[140px] truncate">
                            {incoming.parentNode.shortLabel}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onMouseEnter={() => setHoveredId(node.id)}
                        onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                        onClick={() => setSelectedId((prev) => (prev === node.id ? null : node.id))}
                        onDoubleClick={() => handleToggleNodeCompletion(meta)}
                        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-full border px-4 py-2 text-left transition hover:scale-[1.03] ${stateClasses} ${
                          pos.isKeystone || isRoot ? 'border-2' : ''
                        } ${
                          isSelected
                            ? 'ring-2 ring-primary-300 ring-offset-2 ring-offset-surface-950'
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="flex items-center gap-1 text-[9px] font-bold tracking-wider uppercase"
                            style={{ color: isRoot ? '#f6dc8d' : stageLayout.stage.accent }}
                          >
                            <KindIcon kind={node.kind} />
                            {node.unlockTag ?? node.kind}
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
                          <span className="truncate font-display text-xs font-bold leading-tight">
                            {node.shortLabel}
                          </span>
                          {outgoingNext.length > 0 && pos.directChildCount === 0 && (
                            <span
                              className="shrink-0 rounded-full bg-surface-950/80 px-1.5 py-0.5 text-[9px] font-bold text-primary-300"
                              title={`Unlocks ${outgoingNext.map((o) => o.childNode.shortLabel).join(', ')} in later stages`}
                            >
                              → S{outgoingNext[0].childStage.order}
                            </span>
                          )}
                        </div>
                      </button>

                      {/* Optional In-Place Intra-Stage Collapse/Expand Bud */}
                      {pos.directChildCount > 0 && !isRoot && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCollapse(node.id);
                          }}
                          style={{
                            left: stageLayout.nodeW + 8,
                            top: stageLayout.nodeH / 2,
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
                  <span className="badge preset-tonal-primary text-[10px] font-semibold">
                    Stage {STAGE_BY_ID.get(getNodeProgressionStage(selectedMeta.node.id))?.order}:{' '}
                    {STAGE_BY_ID.get(getNodeProgressionStage(selectedMeta.node.id))?.shortLabel}
                  </span>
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

              {/* Cross-Stage & Intra-Stage Lineage */}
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
                      const pStage = STAGE_BY_ID.get(getNodeProgressionStage(p.id))!;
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
                          {pStage.id !== getNodeProgressionStage(selectedMeta.node.id) && (
                            <span className="ml-1 opacity-75">(S{pStage.order})</span>
                          )}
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
                        const cStage = STAGE_BY_ID.get(getNodeProgressionStage(cid))!;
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
                            <span className="ml-1 opacity-75">(S{cStage.order})</span>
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
                      {selectedChildren.map(({ node: c, completed, stage: cStage }) => (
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
                          {cStage.id !== getNodeProgressionStage(selectedMeta.node.id) && (
                            <span className="ml-0.5 opacity-75">(S{cStage.order})</span>
                          )}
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
                {activeStage === 'overview' ? 'Stage-by-Stage Progression' : 'Inspect Any Unlock'}
              </p>
              <p className="mt-1.5 max-w-xs leading-relaxed">
                {activeStage === 'overview'
                  ? 'Work through OSRS one stage at a time — from Very Early foundations all the way to Endgame Raids and Grandmaster capes.'
                  : 'Click any tag in this stage to inspect requirements, Ironman/Main advice, and jump cleanly to prerequisites or next-stage unlocks.'}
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

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { Progress } from '@skeletonlabs/skeleton-react';
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Maximize2,
  Pin,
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
  JOURNEY_CANVAS,
  JOURNEY_EDGES,
  JOURNEY_ERAS,
  JOURNEY_NODES,
  type JourneyEraId,
  type JourneyNodeDef,
  type JourneyNodeKind,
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
const NODE_BY_ID = new Map(JOURNEY_NODES.map((n) => [n.id, n]));

const { width: CANVAS_W, height: CANVAS_H, nodeW: NODE_W, nodeH: NODE_H } = JOURNEY_CANVAS;

type NodeVisualState = 'completed' | 'in_progress' | 'ready' | 'almost_ready' | 'locked';

interface ResolvedNodeMeta {
  node: JourneyNodeDef;
  x: number;
  y: number;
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

function resolveNodeMeta(node: JourneyNodeDef, profile: AccountProfile): ResolvedNodeMeta {
  const { x, y } = node;
  const isIron = profile.accountMode === 'ironman';

  if (node.kind === 'quest') {
    const q = QUEST_BY_ID.get(node.refId)!;
    const status = profile.questStatuses[q.id] ?? 0;
    const req = evaluateRequirements(q.requires, profile);
    const state: NodeVisualState =
      status === 2
        ? 'completed'
        : status === 1
          ? 'in_progress'
          : req.met
            ? 'ready'
            : req.almostReady
              ? 'almost_ready'
              : 'locked';
    return {
      node,
      x,
      y,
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
      : req.met
        ? 'ready'
        : req.almostReady
          ? 'almost_ready'
          : 'locked';
    return {
      node,
      x,
      y,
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
      : req.met
        ? 'ready'
        : req.almostReady
          ? 'almost_ready'
          : 'locked';
    return {
      node,
      x,
      y,
      title: m.title,
      whyItMatters: m.whyItMatters,
      advice: isIron ? m.ironmanAdvice : m.mainAdvice,
      wikiUrl: getWikiUrl(m.wikiTitle, m.wikiAnchor),
      state,
      missingSkills: req.missingSkills,
      missingQuests: req.missingQuests,
      missingDiaries: req.missingDiaries,
      canPin: true,
    };
  }

  if (node.kind === 'gear') {
    const g = GEAR_BY_ID.get(node.refId)!;
    const owned = profile.ownedGear.includes(g.id);
    const req = evaluateRequirements(g.requires, profile);
    const state: NodeVisualState = owned
      ? 'completed'
      : req.met
        ? 'ready'
        : req.almostReady
          ? 'almost_ready'
          : 'locked';
    return {
      node,
      x,
      y,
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
    kc > 0 ? 'completed' : req.met ? 'ready' : req.almostReady ? 'almost_ready' : 'locked';
  return {
    node,
    x,
    y,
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

function getConnectedSets(focusId: string | null): {
  ancestors: Set<string>;
  descendants: Set<string>;
  activeNodes: Set<string>;
} {
  const ancestors = new Set<string>();
  const descendants = new Set<string>();
  const activeNodes = new Set<string>();
  if (!focusId) return { ancestors, descendants, activeNodes };

  activeNodes.add(focusId);

  const upQueue = [focusId];
  while (upQueue.length > 0) {
    const curr = upQueue.shift()!;
    for (const e of JOURNEY_EDGES) {
      if (e.to === curr && !ancestors.has(e.from)) {
        ancestors.add(e.from);
        activeNodes.add(e.from);
        upQueue.push(e.from);
      }
    }
  }

  const downQueue = [focusId];
  while (downQueue.length > 0) {
    const curr = downQueue.shift()!;
    for (const e of JOURNEY_EDGES) {
      if (e.from === curr && !descendants.has(e.to)) {
        descendants.add(e.to);
        activeNodes.add(e.to);
        downQueue.push(e.to);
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

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<'all' | JourneyNodeKind>('all');
  const [zoom, setZoom] = useState(0.62);
  const [pan, setPan] = useState({ x: 16, y: 10 });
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
      const nextZoom = Math.max(0.28, Math.min(1.5, Number((oldZoom * factor).toFixed(3))));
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

  const resolvedMap = useMemo(() => {
    const map = new Map<string, ResolvedNodeMeta>();
    for (const node of JOURNEY_NODES) {
      map.set(node.id, resolveNodeMeta(node, profile));
    }
    return map;
  }, [profile]);

  const resolvedList = useMemo(() => Array.from(resolvedMap.values()), [resolvedMap]);

  const completedCount = resolvedList.filter((m) => m.state === 'completed').length;
  const readyCount = resolvedList.filter(
    (m) => m.state === 'ready' || m.state === 'in_progress',
  ).length;
  const completionPct = Math.round((completedCount / resolvedList.length) * 100);

  // Active focus for path highlighting: pinned selection takes precedence, else live hover preview
  const focusId = selectedId ?? hoveredId;

  const { ancestors, descendants, activeNodes } = useMemo(
    () => getConnectedSets(focusId),
    [focusId],
  );

  const selectedMeta = selectedId ? resolvedMap.get(selectedId) ?? null : null;

  const directParents = useMemo(() => {
    if (!selectedId) return [];
    return JOURNEY_EDGES.filter((e) => e.to === selectedId)
      .map((e) => resolvedMap.get(e.from))
      .filter((m): m is ResolvedNodeMeta => Boolean(m));
  }, [selectedId, resolvedMap]);

  const directChildren = useMemo(() => {
    if (!selectedId) return [];
    return JOURNEY_EDGES.filter((e) => e.from === selectedId)
      .map((e) => resolvedMap.get(e.to))
      .filter((m): m is ResolvedNodeMeta => Boolean(m));
  }, [selectedId, resolvedMap]);

  const handleToggleNodeCompletion = (meta: ResolvedNodeMeta) => {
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

  const jumpToEra = (eraId: JourneyEraId) => {
    const info = JOURNEY_ERAS.find((s) => s.id === eraId);
    if (!info) return;
    const targetZoom = Math.max(zoom, 0.58);
    setZoom(targetZoom);
    setPan({ x: Math.min(18, -info.xStart * targetZoom + 24), y: 10 });
  };

  const fitAll = () => {
    const el = viewportRef.current;
    if (!el) {
      setZoom(0.32);
      setPan({ x: 10, y: 10 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const fitX = (rect.width - 24) / CANVAS_W;
    const fitY = (rect.height - 24) / CANVAS_H;
    const nextZoom = Math.max(0.28, Math.min(0.8, Number(Math.min(fitX, fitY).toFixed(3))));
    const offsetX = (rect.width - CANVAS_W * nextZoom) / 2;
    const offsetY = (rect.height - CANVAS_H * nextZoom) / 2;
    setZoom(nextZoom);
    setPan({ x: Math.max(8, offsetX), y: Math.max(8, offsetY) });
  };

  const resetView = () => {
    setZoom(0.62);
    setPan({ x: 16, y: 10 });
  };

  return (
    <div className="space-y-4">
      {/* Top Journey Controls & Progress Bar */}
      <section className="osrs-panel rounded-xl p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-primary-200">
                Gielinor 7-Era Journey Map
              </h2>
              <span className="badge preset-tonal-success text-[11px] font-semibold">
                {completedCount}/{resolvedList.length} Complete ({completionPct}%)
              </span>
              <span className="badge preset-filled-primary-500 text-[11px] font-bold">
                {readyCount} Ready Next
              </span>
            </div>
            <p className="text-xs text-surface-400">
              Hover any node to preview its connections • Click to lock & inspect • Double-click to toggle • Drag to pan • Scroll to zoom.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                      ? 'bg-primary-500 font-semibold text-surface-950'
                      : 'text-surface-300 hover:text-surface-100'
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
                onClick={() => setZoom((z) => Math.max(0.28, Number((z - 0.1).toFixed(2))))}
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
                onClick={fitAll}
                className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-surface-300 hover:bg-surface-800 hover:text-primary-200"
                title="Fit entire 7-Era map"
              >
                <Scan className="h-3.5 w-3.5" />
                Fit
              </button>
              <button
                type="button"
                onClick={resetView}
                className="rounded p-1 text-surface-300 hover:bg-surface-800"
                title="Reset pan & zoom"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 7-Era Quick Jump Bar */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-surface-400 uppercase">
            Jump to Era:
          </span>
          {JOURNEY_ERAS.map((era, idx) => (
            <button
              key={era.id}
              type="button"
              onClick={() => jumpToEra(era.id)}
              className="rounded-md border border-surface-700/90 bg-surface-950/75 px-2 py-1 text-[11px] text-surface-200 transition hover:border-primary-400 hover:text-primary-200"
            >
              <span className="mr-1 text-primary-400/80">{idx}.</span>
              {era.shortLabel}
            </button>
          ))}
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
            <span className="h-2.5 w-2.5 rounded-full bg-success-500" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-warning-400" /> In Progress
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary-400 ring-2 ring-primary-400/40" />{' '}
            Ready Now
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-surface-600" /> Locked / Upcoming
          </span>
          {selectedId && (
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="ml-auto text-primary-300 underline-offset-2 hover:underline"
            >
              Clear path highlight
            </button>
          )}
        </div>
      </section>

      {/* Main Split: Spacious Interactive Diagram Canvas + Node Inspector */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Interactive Pan/Zoom Canvas */}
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
          <div
            style={{
              width: CANVAS_W,
              height: CANVAS_H,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
            }}
            className="relative"
          >
            {/* 7 Era Background Zones */}
            {JOURNEY_ERAS.map((era, idx) => (
              <div
                key={era.id}
                style={{
                  left: era.xStart,
                  top: 14,
                  width: era.xEnd - era.xStart,
                  height: CANVAS_H - 28,
                }}
                className={`pointer-events-none absolute rounded-2xl border ${
                  idx % 2 === 0
                    ? 'border-surface-800/70 bg-surface-950/30'
                    : 'border-surface-800/40 bg-surface-900/15'
                }`}
              >
                <div className="px-4 py-2.5 font-display text-xs font-bold tracking-wider text-primary-400/90 uppercase">
                  {era.label}
                </div>
              </div>
            ))}

            {/* SVG Dependency Connectors */}
            <svg
              width={CANVAS_W}
              height={CANVAS_H}
              className="pointer-events-none absolute inset-0"
            >
              <defs>
                <marker
                  id="arrow-gold"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#f0c654" />
                </marker>
                <marker
                  id="arrow-green"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#45ca76" />
                </marker>
                <marker
                  id="arrow-muted"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#6e5c48" />
                </marker>
              </defs>

              {JOURNEY_EDGES.map((edge) => {
                const from = resolvedMap.get(edge.from);
                const to = resolvedMap.get(edge.to);
                if (!from || !to) return null;

                const x1 = from.x + NODE_W;
                const y1 = from.y + NODE_H / 2;
                const x2 = to.x;
                const y2 = to.y + NODE_H / 2;
                const horizSpan = Math.abs(x2 - x1);
                const vertSpan = Math.abs(y2 - y1);
                const cp = Math.max(55, horizSpan * 0.44);
                // Add gentle vertical arch for long cross-track jumps so lines flow cleanly
                const midLift = horizSpan > 420 && vertSpan < 40 ? -36 : 0;
                const path = `M ${x1} ${y1} C ${x1 + cp} ${y1 + midLift}, ${x2 - cp} ${y2 + midLift}, ${x2} ${y2}`;

                const isHighlighted =
                  focusId !== null &&
                  activeNodes.has(edge.from) &&
                  activeNodes.has(edge.to) &&
                  ((ancestors.has(edge.from) &&
                    (ancestors.has(edge.to) || edge.to === focusId)) ||
                    (descendants.has(edge.to) &&
                      (descendants.has(edge.from) || edge.from === focusId)));

                const bothDone = from.state === 'completed' && to.state === 'completed';
                const nextStepEdge =
                  from.state === 'completed' &&
                  (to.state === 'ready' || to.state === 'in_progress');

                // Calmer default edges so the diagram feels spacious and uncluttered
                let stroke = '#5a4b3b';
                let marker = 'url(#arrow-muted)';
                let strokeWidth = 1.4;
                let opacity = focusId ? 0.08 : 0.28;

                if (bothDone) {
                  stroke = '#22b058';
                  marker = 'url(#arrow-green)';
                  strokeWidth = 1.8;
                  opacity = focusId ? (isHighlighted ? 0.95 : 0.1) : 0.5;
                } else if (nextStepEdge) {
                  stroke = '#e5b134';
                  marker = 'url(#arrow-gold)';
                  strokeWidth = 2.1;
                  opacity = focusId ? (isHighlighted ? 1 : 0.14) : 0.72;
                }

                if (isHighlighted) {
                  stroke = bothDone ? '#45ca76' : '#f0c654';
                  marker = bothDone ? 'url(#arrow-green)' : 'url(#arrow-gold)';
                  strokeWidth = 2.8;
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
                    strokeDasharray={isHighlighted && !bothDone ? '7 4' : undefined}
                    markerEnd={marker}
                  />
                );
              })}
            </svg>

            {/* Interactive Milestone Nodes */}
            {resolvedList.map((meta) => {
              const isSelected = selectedId === meta.node.id;
              const isPinned = profile.pinnedGoalId === meta.node.refId;
              const matchesFilter = kindFilter === 'all' || meta.node.kind === kindFilter;
              const inPath = !focusId || activeNodes.has(meta.node.id);
              const dimmed = !matchesFilter || !inPath;

              const stateClasses =
                meta.state === 'completed'
                  ? 'border-success-500/80 bg-success-950/80 text-success-100'
                  : meta.state === 'in_progress'
                    ? 'border-warning-400 bg-warning-950/80 text-warning-100 shadow-[0_0_18px_rgba(245,158,11,0.3)]'
                    : meta.state === 'ready'
                      ? 'border-primary-400 bg-surface-900 text-primary-100 shadow-[0_0_20px_rgba(229,177,52,0.3)]'
                      : meta.state === 'almost_ready'
                        ? 'border-warning-700/75 bg-surface-900/95 text-surface-100'
                        : 'border-surface-700/80 bg-surface-950/90 text-surface-300';

              return (
                <button
                  key={meta.node.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(meta.node.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === meta.node.id ? null : prev))}
                  onClick={() => setSelectedId((prev) => (prev === meta.node.id ? null : meta.node.id))}
                  onDoubleClick={() => handleToggleNodeCompletion(meta)}
                  style={{
                    left: meta.x,
                    top: meta.y,
                    width: NODE_W,
                    height: NODE_H,
                  }}
                  className={`absolute flex flex-col justify-between rounded-xl border px-3 py-2 text-left transition duration-150 hover:z-20 hover:scale-[1.04] ${stateClasses} ${
                    isSelected
                      ? 'z-20 ring-2 ring-primary-300 ring-offset-2 ring-offset-surface-950'
                      : 'z-10'
                  } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wide uppercase opacity-85">
                      <KindIcon kind={meta.node.kind} />
                      {meta.node.kind}
                    </span>
                    <span className="flex items-center gap-1">
                      {isPinned && <Pin className="h-3 w-3 text-primary-300" />}
                      {meta.state === 'completed' && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-success-400" />
                      )}
                      {meta.state === 'in_progress' && (
                        <Clock className="h-3.5 w-3.5 text-warning-300" />
                      )}
                      {meta.state === 'ready' && (
                        <Sparkles className="h-3.5 w-3.5 text-primary-300" />
                      )}
                    </span>
                  </div>

                  <div className="truncate font-display text-xs font-bold leading-tight">
                    {meta.node.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Node Inspector Panel */}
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
                          : selectedMeta.state === 'ready'
                            ? 'preset-filled-primary-500'
                            : selectedMeta.state === 'almost_ready'
                              ? 'preset-tonal-warning'
                              : 'preset-tonal-error'
                    }`}
                  >
                    {selectedMeta.state.replace('_', ' ')}
                  </span>
                  <span className="badge preset-tonal-surface text-[10px] uppercase">
                    {selectedMeta.node.kind} • {selectedMeta.node.era}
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
                      Missing Requirements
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

              {/* Upstream Prerequisites & Downstream Unlocks */}
              <div className="space-y-3">
                {directParents.length > 0 && (
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-surface-400 uppercase">
                      Leads From ({directParents.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {directParents.map((p) => (
                        <button
                          key={p.node.id}
                          type="button"
                          onClick={() => setSelectedId(p.node.id)}
                          className={`badge cursor-pointer text-[11px] ${
                            p.state === 'completed'
                              ? 'preset-tonal-success'
                              : 'preset-tonal-surface hover:preset-tonal-primary'
                          }`}
                        >
                          {p.node.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {directChildren.length > 0 && (
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-surface-400 uppercase">
                      Unlocks Next ({directChildren.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {directChildren.map((c) => (
                        <button
                          key={c.node.id}
                          type="button"
                          onClick={() => setSelectedId(c.node.id)}
                          className={`badge cursor-pointer text-[11px] ${
                            c.state === 'completed'
                              ? 'preset-tonal-success'
                              : c.state === 'ready'
                                ? 'preset-tonal-primary'
                                : 'preset-tonal-surface hover:preset-tonal-primary'
                          }`}
                        >
                          → {c.node.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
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
                    : 'Complete'}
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
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center text-xs text-surface-400">
              <Sparkles className="mb-2 h-7 w-7 text-primary-400" />
              <p className="font-display text-sm font-bold text-surface-200">
                Explore Your Gielinor Journey
              </p>
              <p className="mt-1.5 max-w-xs leading-relaxed">
                Hover over any node to preview its full prerequisite & unlock chain, or click a node to inspect advice, missing stats, and Wiki guides.
              </p>
            </div>
          )}

          {/* Quick Jump to Suggested Ready Node */}
          <div className="mt-4 border-t border-surface-800 pt-3">
            <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-surface-400 uppercase">
              Ready Right Now on Your Map
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resolvedList
                .filter((m) => m.state === 'ready' || m.state === 'in_progress')
                .slice(0, 8)
                .map((m) => (
                  <button
                    key={m.node.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(m.node.id);
                      const target = NODE_BY_ID.get(m.node.id);
                      if (target) {
                        setPan({
                          x: Math.min(18, -target.x * zoom + 160),
                          y: Math.min(18, -target.y * zoom + 220),
                        });
                      }
                    }}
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

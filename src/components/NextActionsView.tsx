import { useMemo, useState, type FormEvent } from 'react';
import { Progress } from '@skeletonlabs/skeleton-react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  ExternalLink,
  Flame,
  Pin,
  PinOff,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { getDailiesStatus, getRecommendations, resolveGoalPath } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';
import type { ActivityIntensity, Recommendation, RecommendationCategory } from '../types/osrs';

const CATEGORY_TABS: Array<{ id: RecommendationCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'quest', label: 'Quests' },
  { id: 'diary', label: 'Diaries' },
  { id: 'gear', label: 'Gear' },
  { id: 'skilling', label: 'Skilling' },
  { id: 'boss', label: 'Bosses' },
];

export function NextActionsView() {
  const {
    profile,
    cycleQuestStatus,
    toggleDiary,
    toggleGear,
    setPinnedGoal,
    toggleDailyDone,
    isDailyDoneToday,
    addCustomTask,
    toggleCustomTask,
    deleteCustomTask,
  } = useProfile();

  const [category, setCategory] = useState<RecommendationCategory | 'all'>('all');
  const [intensity, setIntensity] = useState<'all' | ActivityIntensity>('all');
  const [readiness, setReadiness] = useState<'all' | 'ready' | 'almost_ready'>('all');
  const [goalExpanded, setGoalExpanded] = useState(true);
  const [showLockedDailies, setShowLockedDailies] = useState(false);

  const [customTitle, setCustomTitle] = useState('');
  const [customWiki, setCustomWiki] = useState('');
  const [customIntensity, setCustomIntensity] = useState<ActivityIntensity>('active');

  const recommendations = useMemo(
    () => getRecommendations(profile, { category, intensity, readiness, limit: 18 }),
    [profile, category, intensity, readiness],
  );

  const goalPath = useMemo(
    () => (profile.pinnedGoalId ? resolveGoalPath(profile.pinnedGoalId, profile) : null),
    [profile],
  );

  const dailies = useMemo(() => getDailiesStatus(profile), [profile]);
  const unlockedDailies = dailies.filter((d) => d.unlocked);
  const lockedDailies = dailies.filter((d) => !d.unlocked);

  const handleCompleteRec = (rec: Recommendation) => {
    if (rec.category === 'quest') {
      cycleQuestStatus(rec.targetId, 2);
    } else if (rec.category === 'diary') {
      toggleDiary(rec.targetId);
    } else if (rec.category === 'gear') {
      toggleGear(rec.targetId);
    }
  };

  const handleAddCustomTask = (e: FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    addCustomTask(customTitle, customIntensity, customWiki || undefined);
    setCustomTitle('');
    setCustomWiki('');
  };

  return (
    <div className="space-y-6">
      {/* Unlocked Dailies & Recurring Runs Strip */}
      <section className="osrs-panel rounded-xl p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary-400" />
            <h2 className="font-display text-sm font-bold tracking-wide text-primary-200 uppercase">
              Unlocked Dailies & Runs ({unlockedDailies.length}/{dailies.length})
            </h2>
          </div>
          {lockedDailies.length > 0 && (
            <button
              type="button"
              onClick={() => setShowLockedDailies((v) => !v)}
              className="text-xs text-surface-300 underline-offset-2 hover:text-primary-300 hover:underline"
            >
              {showLockedDailies ? 'Hide locked' : `Show ${lockedDailies.length} locked`}
            </button>
          )}
        </div>

        {unlockedDailies.length === 0 ? (
          <p className="text-xs text-surface-400">
            No recurring runs unlocked yet—rush <strong>Bone Voyage</strong> (Birdhouses) and{' '}
            <strong>Fairytale I</strong> (Herb runs)!
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {unlockedDailies.map(({ daily }) => {
              const done = isDailyDoneToday(daily.id);
              return (
                <div
                  key={daily.id}
                  className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 transition ${
                    done
                      ? 'border-success-600/50 bg-success-950/35'
                      : 'border-surface-700/80 bg-surface-950/50 hover:border-primary-500/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleDailyDone(daily.id)}
                    className="flex flex-1 items-start gap-2 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        done
                          ? 'border-success-500 bg-success-500 text-surface-950'
                          : 'border-surface-500 bg-surface-900'
                      }`}
                    >
                      {done && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`truncate text-xs font-semibold ${
                            done ? 'text-success-300 line-through' : 'text-surface-100'
                          }`}
                        >
                          {daily.title}
                        </span>
                        <span className="rounded bg-surface-800 px-1.5 py-0.5 text-[10px] text-surface-300">
                          {daily.cadence}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-surface-400">
                        {daily.reward}
                      </p>
                    </div>
                  </button>
                  <a
                    href={getWikiUrl(daily.wikiTitle)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-surface-400 hover:text-primary-300"
                    title={`Open ${daily.title} on OSRS Wiki`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {showLockedDailies && lockedDailies.length > 0 && (
          <div className="mt-2.5 grid gap-2 border-t border-surface-800 pt-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {lockedDailies.map(({ daily, missingText }) => (
              <div
                key={daily.id}
                className="rounded-lg border border-surface-800 bg-surface-950/30 p-2.5 opacity-75"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-medium text-surface-300">{daily.title}</span>
                  <span className="text-[10px] text-surface-500">Locked</span>
                </div>
                <p className="mt-0.5 text-[11px] text-warning-400/90">{missingText}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pinned Goal Prerequisite Tracker */}
      {goalPath && (
        <section className="osrs-panel-gold rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="badge preset-filled-primary-500 gap-1 text-[11px] font-bold">
                  <Pin className="h-3 w-3" />
                  Pinned Goal
                </span>
                <span className="text-xs text-surface-300">
                  {goalPath.completedSteps} / {goalPath.totalSteps} steps complete ({goalPath.percent}%)
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-primary-200">
                {goalPath.title}
              </h2>
              <p className="text-xs text-surface-300">{goalPath.whyItMatters}</p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={goalPath.wikiUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm preset-tonal-primary gap-1 text-xs"
              >
                Wiki <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setGoalExpanded((v) => !v)}
                className="btn btn-sm preset-tonal-surface gap-1 text-xs"
              >
                {goalExpanded ? (
                  <>
                    Hide Steps <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Show Steps <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setPinnedGoal(undefined)}
                className="btn-icon btn-icon-sm preset-tonal-surface"
                title="Unpin goal"
              >
                <PinOff className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-3">
            <Progress
              value={goalPath.percent}
              max={100}
              height="h-2.5"
              trackBg="bg-surface-800"
              meterBg="bg-primary-500"
            />
          </div>

          {goalExpanded && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {goalPath.steps.map((step) => (
                <a
                  key={step.id}
                  href={step.wikiUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                    step.completed
                      ? 'border-success-700/50 bg-success-950/30 text-success-300'
                      : step.inProgress
                        ? 'border-warning-500/50 bg-warning-950/30 text-warning-200'
                        : 'border-surface-700/80 bg-surface-950/60 text-surface-200 hover:border-primary-500/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{step.title}</div>
                    <div className="truncate text-[11px] opacity-80">{step.detail}</div>
                  </div>
                  <span className="shrink-0 text-[10px] font-bold uppercase">
                    {step.completed ? 'Done' : step.inProgress ? 'Active' : step.type}
                  </span>
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Main Grid: Recommendations + Personal Custom Tasks */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Filters Bar */}
          <div className="osrs-panel flex flex-col gap-3 rounded-xl p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`btn btn-sm text-xs ${
                    category === tab.id
                      ? 'preset-filled-primary-500 font-semibold'
                      : 'preset-tonal-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* AFK vs Active Intensity Toggle */}
              <div className="flex rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setIntensity('all')}
                  className={`rounded px-2 py-1 ${
                    intensity === 'all' ? 'bg-surface-700 font-semibold text-surface-50' : 'text-surface-400'
                  }`}
                >
                  Any
                </button>
                <button
                  type="button"
                  onClick={() => setIntensity('afk')}
                  className={`flex items-center gap-1 rounded px-2 py-1 ${
                    intensity === 'afk'
                      ? 'bg-secondary-600 font-semibold text-white'
                      : 'text-surface-400'
                  }`}
                >
                  <Coffee className="h-3 w-3" /> AFK
                </button>
                <button
                  type="button"
                  onClick={() => setIntensity('active')}
                  className={`flex items-center gap-1 rounded px-2 py-1 ${
                    intensity === 'active'
                      ? 'bg-tertiary-600 font-semibold text-white'
                      : 'text-surface-400'
                  }`}
                >
                  <Flame className="h-3 w-3" /> Active
                </button>
              </div>

              <select
                aria-label="Filter by readiness"
                value={readiness}
                onChange={(e) => setReadiness(e.target.value as typeof readiness)}
                className="select w-auto rounded-md border border-surface-700 bg-surface-950 px-2.5 py-1 text-xs text-surface-200"
              >
                <option value="all">Ready & Almost Ready</option>
                <option value="ready">Ready Now Only</option>
                <option value="almost_ready">Almost Ready Only</option>
              </select>
            </div>
          </div>

          {/* Recommendations List */}
          {recommendations.length === 0 ? (
            <div className="osrs-panel rounded-xl p-8 text-center">
              <Sparkles className="mx-auto mb-2 h-8 w-8 text-primary-400" />
              <h3 className="font-display text-base font-bold text-surface-100">
                No matching recommendations
              </h3>
              <p className="mt-1 text-xs text-surface-400">
                Try switching the AFK/Active filter to <strong>Any</strong> or broadening the category filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recommendations.map((rec) => {
                const isPinned = profile.pinnedGoalId === rec.targetId;
                return (
                  <article
                    key={rec.id}
                    className="osrs-panel rounded-xl p-4 transition hover:border-primary-500/45"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`badge text-[10px] font-bold uppercase ${
                              rec.readiness === 'in_progress'
                                ? 'preset-filled-warning-500'
                                : rec.readiness === 'ready'
                                  ? 'preset-tonal-success'
                                  : 'preset-tonal-warning'
                            }`}
                          >
                            {rec.readiness === 'in_progress'
                              ? 'In Progress'
                              : rec.readiness === 'ready'
                                ? 'Ready Now'
                                : 'Almost Ready'}
                          </span>
                          <span className="badge preset-tonal-surface text-[10px] uppercase">
                            {rec.category}
                          </span>
                          <span
                            className={`badge text-[10px] ${
                              rec.intensity === 'afk'
                                ? 'preset-tonal-secondary'
                                : 'preset-tonal-tertiary'
                            }`}
                          >
                            {rec.intensity === 'afk' ? 'AFK / Chill' : 'Active'}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-primary-200">
                          {rec.title}
                        </h3>
                        <p className="text-xs text-surface-400">{rec.subtitle}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {rec.canPin && (
                          <button
                            type="button"
                            onClick={() => setPinnedGoal(isPinned ? undefined : rec.targetId)}
                            className={`btn btn-sm text-xs ${
                              isPinned ? 'preset-filled-primary-500' : 'preset-tonal-surface'
                            }`}
                            title={isPinned ? 'Unpin goal' : 'Pin as active goal'}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {rec.canComplete && (
                          <button
                            type="button"
                            onClick={() => handleCompleteRec(rec)}
                            className="btn btn-sm preset-tonal-success gap-1 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Done
                          </button>
                        )}
                        <a
                          href={rec.wikiUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm preset-tonal-primary gap-1 text-xs"
                        >
                          Wiki <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    <p className="mt-2.5 text-sm text-surface-100">{rec.whyItMatters}</p>

                    <div className="mt-2 rounded-lg border border-surface-800 bg-surface-950/60 px-3 py-2 text-xs text-surface-200">
                      <span className="font-semibold text-primary-300">
                        {profile.accountMode === 'ironman' ? 'Ironman Tip: ' : 'Main Tip: '}
                      </span>
                      {rec.modeAdvice}
                    </div>

                    {(rec.missingSkills.length > 0 ||
                      rec.missingQuests.length > 0 ||
                      rec.missingDiaries.length > 0) && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                        {rec.missingSkills.map((ms) => (
                          <span key={ms.skill} className="badge preset-tonal-warning">
                            Need {ms.required} {ms.skill} (+{ms.required - ms.current})
                          </span>
                        ))}
                        {rec.missingQuests.map((q) => (
                          <span key={q} className="badge preset-tonal-error">
                            Quest: {q}
                          </span>
                        ))}
                        {rec.missingDiaries.map((d) => (
                          <span key={d} className="badge preset-tonal-error">
                            Diary: {d}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Rail: Personal Custom Tasks */}
        <aside className="space-y-4">
          <div className="osrs-panel rounded-xl p-4">
            <h2 className="font-display text-sm font-bold tracking-wide text-primary-200 uppercase">
              Personal Goals & Notes
            </h2>
            <p className="mt-0.5 text-xs text-surface-400">
              Add your own ad-hoc OSRS goals (saved locally in your browser).
            </p>

            <form onSubmit={handleAddCustomTask} className="mt-3 space-y-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Grind 100 Barrows chests..."
                className="input w-full rounded-md border border-surface-700 bg-surface-950 px-3 py-1.5 text-xs text-surface-100 placeholder:text-surface-500"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customWiki}
                  onChange={(e) => setCustomWiki(e.target.value)}
                  placeholder="Optional Wiki page (e.g., Barrows)"
                  className="input flex-1 rounded-md border border-surface-700 bg-surface-950 px-3 py-1.5 text-xs text-surface-100 placeholder:text-surface-500"
                />
                <select
                  value={customIntensity}
                  onChange={(e) => setCustomIntensity(e.target.value as ActivityIntensity)}
                  className="select w-24 rounded-md border border-surface-700 bg-surface-950 px-2 py-1.5 text-xs text-surface-200"
                >
                  <option value="active">Active</option>
                  <option value="afk">AFK</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={!customTitle.trim()}
                className="btn btn-sm preset-filled-primary-500 w-full gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Personal Task
              </button>
            </form>

            <div className="mt-4 space-y-2">
              {profile.customTasks.length === 0 ? (
                <p className="text-center text-xs text-surface-500">No personal tasks yet.</p>
              ) : (
                profile.customTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-xs ${
                      task.completed
                        ? 'border-success-700/40 bg-success-950/25 opacity-70'
                        : 'border-surface-800 bg-surface-950/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCustomTask(task.id)}
                      className="flex flex-1 items-start gap-2 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          task.completed
                            ? 'border-success-500 bg-success-500 text-surface-950'
                            : 'border-surface-500 bg-surface-900'
                        }`}
                      >
                        {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div>
                        <span
                          className={
                            task.completed
                              ? 'text-success-300 line-through'
                              : 'font-medium text-surface-100'
                          }
                        >
                          {task.title}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="rounded bg-surface-800 px-1.5 py-0.5 text-[10px] text-surface-300 uppercase">
                            {task.intensity}
                          </span>
                          {task.wikiTitle && (
                            <a
                              href={getWikiUrl(task.wikiTitle)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-0.5 text-[11px] text-primary-400 hover:underline"
                            >
                              Wiki <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomTask(task.id)}
                      className="text-surface-500 hover:text-error-400"
                      aria-label="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

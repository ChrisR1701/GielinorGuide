import { useState } from 'react';
import { Award, CheckCircle2, Circle, Clock, ExternalLink, Pin, ScrollText } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { DIARIES, QUEST_CHAINS, QUESTS } from '../data/quests';
import { evaluateRequirements } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';
import type { QuestChain } from '../types/osrs';

const CHAIN_ORDER: QuestChain[] = [
  'early-xp',
  'mobility',
  'mid-milestones',
  'spellbooks-gear',
  'late-gateways',
];

export function QuestsView() {
  const { profile, cycleQuestStatus, toggleDiary, setPinnedGoal } = useProfile();
  const [subTab, setSubTab] = useState<'quests' | 'diaries'>('quests');
  const [hideCompleted, setHideCompleted] = useState(false);

  const completedQuestsCount = QUESTS.filter((q) => profile.questStatuses[q.id] === 2).length;
  const completedDiariesCount = DIARIES.filter((d) =>
    profile.completedDiaries.includes(d.id),
  ).length;

  return (
    <div className="space-y-5">
      <div className="osrs-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('quests')}
            className={`btn btn-sm gap-1.5 text-xs ${
              subTab === 'quests' ? 'preset-filled-primary-500 font-semibold' : 'preset-tonal-surface'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" />
            Key Quests ({completedQuestsCount}/{QUESTS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('diaries')}
            className={`btn btn-sm gap-1.5 text-xs ${
              subTab === 'diaries' ? 'preset-filled-primary-500 font-semibold' : 'preset-tonal-surface'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            High-Impact Diaries ({completedDiariesCount}/{DIARIES.length})
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-surface-300">
          <input
            type="checkbox"
            checked={hideCompleted}
            onChange={(e) => setHideCompleted(e.target.checked)}
            className="checkbox"
          />
          Hide completed
        </label>
      </div>

      {subTab === 'quests' ? (
        <div className="space-y-6">
          {CHAIN_ORDER.map((chainKey) => {
            const chainMeta = QUEST_CHAINS[chainKey];
            const items = QUESTS.filter((q) => {
              if (q.chain !== chainKey) return false;
              if (hideCompleted && profile.questStatuses[q.id] === 2) return false;
              return true;
            });

            if (items.length === 0) return null;

            return (
              <section key={chainKey} className="space-y-3">
                <div>
                  <h2 className="font-display text-base font-bold text-primary-300">
                    {chainMeta.label}
                  </h2>
                  <p className="text-xs text-surface-400">{chainMeta.description}</p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {items.map((quest) => {
                    const status = profile.questStatuses[quest.id] ?? 0;
                    const req = evaluateRequirements(quest.requires, profile);
                    const isPinned = profile.pinnedGoalId === quest.id;

                    // Classic OSRS Quest List color coding: green = done, yellow = in progress, red/stone = not started
                    const titleColor =
                      status === 2
                        ? 'text-success-400'
                        : status === 1
                          ? 'text-warning-300'
                          : req.met
                            ? 'text-primary-200'
                            : 'text-error-300';

                    return (
                      <article
                        key={quest.id}
                        className={`osrs-panel flex flex-col justify-between rounded-xl p-4 ${
                          status === 2 ? 'opacity-80' : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => cycleQuestStatus(quest.id)}
                              className="flex items-start gap-2 text-left"
                              title="Click to cycle: Not Started → Completed → In Progress"
                            >
                              {status === 2 ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-400" />
                              ) : status === 1 ? (
                                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-warning-400" />
                              ) : (
                                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-surface-500" />
                              )}
                              <div>
                                <h3 className={`font-display text-sm font-bold ${titleColor}`}>
                                  {quest.title}
                                </h3>
                                <p className="mt-0.5 text-xs text-surface-300">{quest.summary}</p>
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center gap-1">
                              {status !== 2 && (
                                <button
                                  type="button"
                                  onClick={() => setPinnedGoal(isPinned ? undefined : quest.id)}
                                  className={`btn-icon btn-icon-sm ${
                                    isPinned ? 'preset-filled-primary-500' : 'preset-tonal-surface'
                                  }`}
                                  title="Pin goal to see full prerequisite path"
                                >
                                  <Pin className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <a
                                href={getWikiUrl(quest.wikiTitle)}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-icon btn-icon-sm preset-tonal-primary"
                                title="Open on OSRS Wiki"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {quest.unlocks.map((u) => (
                              <span
                                key={u}
                                className="rounded bg-surface-800/90 px-2 py-0.5 text-[11px] text-primary-200"
                              >
                                {u}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 space-y-2 border-t border-surface-800 pt-2.5 text-xs">
                          <p className="text-surface-300">
                            <span className="font-semibold text-primary-300">
                              {profile.accountMode === 'ironman' ? 'Ironman: ' : 'Main: '}
                            </span>
                            {profile.accountMode === 'ironman'
                              ? quest.ironmanAdvice
                              : quest.mainAdvice}
                          </p>
                          {status !== 2 && !req.met && (
                            <div className="flex flex-wrap gap-1 text-[11px]">
                              {req.missingSkills.map((ms) => (
                                <span key={ms.skill} className="badge preset-tonal-warning">
                                  {ms.required} {ms.skill} (have {ms.current})
                                </span>
                              ))}
                              {req.missingQuests.map((mq) => (
                                <span key={mq} className="badge preset-tonal-error">
                                  Req: {mq}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {DIARIES.filter((d) => !(hideCompleted && profile.completedDiaries.includes(d.id))).map(
            (diary) => {
              const done = profile.completedDiaries.includes(diary.id);
              const req = evaluateRequirements(diary.requires, profile);
              const isPinned = profile.pinnedGoalId === diary.id;

              return (
                <article
                  key={diary.id}
                  className={`osrs-panel flex flex-col justify-between rounded-xl p-4 ${
                    done ? 'opacity-80' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleDiary(diary.id)}
                        className="flex items-start gap-2 text-left"
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-400" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-surface-500" />
                        )}
                        <div>
                          <h3
                            className={`font-display text-sm font-bold ${
                              done
                                ? 'text-success-400'
                                : req.met
                                  ? 'text-primary-200'
                                  : 'text-surface-100'
                            }`}
                          >
                            {diary.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-surface-300">{diary.summary}</p>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        {!done && (
                          <button
                            type="button"
                            onClick={() => setPinnedGoal(isPinned ? undefined : diary.id)}
                            className={`btn-icon btn-icon-sm ${
                              isPinned ? 'preset-filled-primary-500' : 'preset-tonal-surface'
                            }`}
                            title="Pin diary as active goal"
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <a
                          href={getWikiUrl(diary.wikiTitle, diary.wikiAnchor)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-icon btn-icon-sm preset-tonal-primary"
                          title="Open Diary on OSRS Wiki"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {diary.unlocks.map((u) => (
                        <span
                          key={u}
                          className="rounded bg-surface-800/90 px-2 py-0.5 text-[11px] text-secondary-200"
                        >
                          {u}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 border-t border-surface-800 pt-2.5 text-xs">
                    <p className="text-surface-300">
                      <span className="font-semibold text-primary-300">
                        {profile.accountMode === 'ironman' ? 'Ironman: ' : 'Main: '}
                      </span>
                      {profile.accountMode === 'ironman' ? diary.ironmanAdvice : diary.mainAdvice}
                    </p>
                    {!done && !req.met && (
                      <div className="flex flex-wrap gap-1 text-[11px]">
                        {req.missingSkills.slice(0, 5).map((ms) => (
                          <span key={ms.skill} className="badge preset-tonal-warning">
                            {ms.required} {ms.skill} ({ms.current})
                          </span>
                        ))}
                        {req.missingSkills.length > 5 && (
                          <span className="badge preset-tonal-surface">
                            +{req.missingSkills.length - 5} more skills
                          </span>
                        )}
                        {req.missingQuests.map((mq) => (
                          <span key={mq} className="badge preset-tonal-error">
                            Quest: {mq}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            },
          )}
        </div>
      )}
    </div>
  );
}

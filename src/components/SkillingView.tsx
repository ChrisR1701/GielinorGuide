import { useState } from 'react';
import { Coffee, ExternalLink, Flame, ScrollText } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { QUESTS } from '../data/quests';
import { SKILL_GUIDES } from '../data/skills';
import { getWikiUrl } from '../lib/wiki';
import type { ActivityIntensity, SkillName } from '../types/osrs';

const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));

export function SkillingView() {
  const { profile, setSkillLevel } = useProfile();
  const [selectedSkill, setSelectedSkill] = useState<SkillName>('slayer');
  const [intensityFilter, setIntensityFilter] = useState<'all' | ActivityIntensity>('all');

  const guide = SKILL_GUIDES.find((s) => s.skill === selectedSkill) ?? SKILL_GUIDES[0];
  const currentLevel = profile.skills[guide.skill].level;

  const visibleBrackets = guide.brackets.filter(
    (b) => intensityFilter === 'all' || b.intensity === intensityFilter,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Classic 23-Skill Grid with Inline Level Editing */}
      <section className="osrs-panel rounded-xl p-4 lg:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold tracking-wide text-primary-200 uppercase">
              Your 23 Skills
            </h2>
            <p className="text-xs text-surface-400">
              Click a skill for its guide, or edit any level directly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {SKILL_GUIDES.map((item) => {
            const level = profile.skills[item.skill].level;
            const active = item.skill === selectedSkill;
            return (
              <div
                key={item.skill}
                onClick={() => setSelectedSkill(item.skill)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedSkill(item.skill);
                }}
                className={`cursor-pointer rounded-lg border p-2 transition ${
                  active
                    ? 'border-primary-400 bg-primary-500/15 shadow-sm'
                    : 'border-surface-700/80 bg-surface-950/60 hover:border-surface-500'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-[11px] font-medium text-surface-200">
                    {item.label}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-[10px] text-surface-500">Lv</span>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={level}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setSkillLevel(item.skill, Number(e.target.value))}
                    aria-label={`${item.label} level`}
                    className="w-12 rounded border border-surface-700 bg-surface-900 px-1.5 py-0.5 text-right font-mono text-xs font-bold text-primary-300 focus:border-primary-400 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right: Tailored Skill Progression Guide */}
      <section className="space-y-4 lg:col-span-7">
        <div className="osrs-panel-gold rounded-xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: guide.color }}
                />
                <h2 className="font-display text-xl font-bold text-primary-200">
                  {guide.label} Progression
                </h2>
                <span className="badge preset-filled-primary-500 font-mono text-xs font-bold">
                  Lv {currentLevel}
                </span>
              </div>
              <p className="mt-1 text-xs text-surface-300">
                Tailored for{' '}
                <strong className="text-primary-300">
                  {profile.accountMode === 'ironman' ? 'Ironman' : 'Main'}
                </strong>{' '}
                — your active level bracket is highlighted below.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-md border border-surface-700 bg-surface-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setIntensityFilter('all')}
                  className={`rounded px-2 py-1 ${
                    intensityFilter === 'all'
                      ? 'bg-surface-700 font-semibold text-surface-50'
                      : 'text-surface-400'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setIntensityFilter('afk')}
                  className={`flex items-center gap-1 rounded px-2 py-1 ${
                    intensityFilter === 'afk'
                      ? 'bg-secondary-600 font-semibold text-white'
                      : 'text-surface-400'
                  }`}
                >
                  <Coffee className="h-3 w-3" /> AFK
                </button>
                <button
                  type="button"
                  onClick={() => setIntensityFilter('active')}
                  className={`flex items-center gap-1 rounded px-2 py-1 ${
                    intensityFilter === 'active'
                      ? 'bg-tertiary-600 font-semibold text-white'
                      : 'text-surface-400'
                  }`}
                >
                  <Flame className="h-3 w-3" /> Active
                </button>
              </div>

              <a
                href={getWikiUrl(guide.wikiTitle)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm preset-tonal-primary gap-1 text-xs"
              >
                Wiki <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {guide.questSkips.length > 0 && (
            <div className="mt-4 rounded-lg border border-surface-700/80 bg-surface-950/60 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-primary-300">
                <ScrollText className="h-3.5 w-3.5" />
                High-Value Quest Skips & Unlocks
              </div>
              <div className="flex flex-wrap gap-1.5">
                {guide.questSkips.map((skip) => {
                  const q = QUEST_BY_ID.get(skip.questId);
                  const done = profile.questStatuses[skip.questId] === 2;
                  return (
                    <a
                      key={skip.questId}
                      href={getWikiUrl(q?.wikiTitle ?? skip.questId)}
                      target="_blank"
                      rel="noreferrer"
                      className={`badge text-[11px] ${
                        done ? 'preset-tonal-success line-through' : 'preset-tonal-primary'
                      }`}
                    >
                      {q?.title ?? skip.questId}: {skip.note}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Level Brackets */}
        <div className="space-y-3">
          {visibleBrackets.length === 0 ? (
            <div className="osrs-panel rounded-xl p-6 text-center text-xs text-surface-400">
              No {intensityFilter.toUpperCase()} brackets listed for {guide.label}. Switch filter to{' '}
              <strong>All</strong> to view all methods.
            </div>
          ) : (
            visibleBrackets.map((bracket) => {
              const isCurrent =
                currentLevel >= bracket.minLevel &&
                (currentLevel < bracket.maxLevel || bracket.maxLevel === 99);
              return (
                <article
                  key={`${bracket.minLevel}-${bracket.title}`}
                  className={`rounded-xl p-4 ${isCurrent ? 'osrs-panel-gold' : 'osrs-panel'}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="badge preset-tonal-surface font-mono text-[11px] font-bold">
                          Lv {bracket.minLevel}–{bracket.maxLevel}
                        </span>
                        {isCurrent && (
                          <span className="badge preset-filled-primary-500 text-[10px] font-bold">
                            Your Current Bracket
                          </span>
                        )}
                        <span
                          className={`badge text-[10px] ${
                            bracket.intensity === 'afk'
                              ? 'preset-tonal-secondary'
                              : 'preset-tonal-tertiary'
                          }`}
                        >
                          {bracket.intensity === 'afk' ? 'AFK / Chill' : 'Active'}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-surface-50">
                        {bracket.title}
                      </h3>
                    </div>

                    <a
                      href={getWikiUrl(bracket.wikiTitle)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm preset-tonal-primary gap-1 text-xs"
                    >
                      Wiki <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  {bracket.unlockNote && (
                    <p className="mt-2 rounded-md border border-primary-500/25 bg-primary-500/10 px-2.5 py-1.5 text-xs text-primary-200">
                      <strong>Key Unlock:</strong> {bracket.unlockNote}
                    </p>
                  )}

                  <p className="mt-2.5 text-sm text-surface-100">
                    <span className="font-semibold text-primary-300">
                      {profile.accountMode === 'ironman' ? 'Ironman Path: ' : 'Main Path: '}
                    </span>
                    {profile.accountMode === 'ironman' ? bracket.ironmanMethod : bracket.mainMethod}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

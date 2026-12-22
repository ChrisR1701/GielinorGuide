import { ExternalLink, Pin, Skull, Trophy } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { BOSSES } from '../data/bosses';
import { evaluateRequirements } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';

export function BossingView() {
  const { profile, setBossKc, setPinnedGoal } = useProfile();

  return (
    <div className="space-y-5">
      <div className="osrs-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div>
          <h2 className="font-display text-base font-bold text-primary-200">
            PvM & Bossing Progression Ladder
          </h2>
          <p className="text-xs text-surface-400">
            Ordered from introductory PvM (Scurrius) to endgame Raids. Boss KC syncs automatically from Wise Old Man / Hiscores, or you can update it manually.
          </p>
        </div>
        <span className="badge preset-tonal-tertiary gap-1.5 text-xs">
          <Trophy className="h-3.5 w-3.5" />
          {BOSSES.filter((b) => (profile.bossKcs[b.womMetric] ?? 0) > 0).length} / {BOSSES.length}{' '}
          Bosses Defeated
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {BOSSES.map((boss) => {
          const kc = profile.bossKcs[boss.womMetric] ?? 0;
          const req = evaluateRequirements(boss.requires, profile);
          const isPinned = profile.pinnedGoalId === boss.id;

          return (
            <article
              key={boss.id}
              className={`rounded-xl p-4 ${
                req.met && kc === 0 ? 'osrs-panel-gold' : 'osrs-panel'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge preset-tonal-surface text-[10px] font-bold uppercase">
                      Tier {boss.tier} • {boss.stage}
                    </span>
                    <span
                      className={`badge text-[10px] font-bold uppercase ${
                        kc > 0
                          ? 'preset-tonal-success'
                          : req.met
                            ? 'preset-filled-primary-500'
                            : req.almostReady
                              ? 'preset-tonal-warning'
                              : 'preset-tonal-error'
                      }`}
                    >
                      {kc > 0
                        ? `${kc} KC`
                        : req.met
                          ? 'Ready to Fight'
                          : req.almostReady
                            ? 'Almost Ready'
                            : 'Locked / Prep Needed'}
                    </span>
                  </div>
                  <h3 className="mt-1 flex items-center gap-1.5 font-display text-base font-bold text-primary-200">
                    <Skull className="h-4 w-4 text-tertiary-400" />
                    {boss.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-surface-300">{boss.summary}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <div className="flex items-center gap-1 rounded-md border border-surface-700 bg-surface-950 px-2 py-1 text-xs">
                    <span className="text-[10px] text-surface-400">KC</span>
                    <input
                      type="number"
                      min={0}
                      value={kc}
                      onChange={(e) => setBossKc(boss.womMetric, Number(e.target.value))}
                      aria-label={`${boss.name} kill count`}
                      className="w-12 bg-transparent text-right font-mono text-xs font-bold text-primary-300 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setPinnedGoal(isPinned ? undefined : boss.id)}
                    className={`btn-icon btn-icon-sm ${
                      isPinned ? 'preset-filled-primary-500' : 'preset-tonal-surface'
                    }`}
                    title="Pin boss goal"
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={getWikiUrl(boss.wikiTitle)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-icon btn-icon-sm preset-tonal-primary"
                    title={`Open ${boss.name} on OSRS Wiki`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {boss.keyDrops.map((drop) => (
                  <span
                    key={drop}
                    className="rounded bg-surface-800/90 px-2 py-0.5 text-[11px] text-primary-200"
                  >
                    {drop}
                  </span>
                ))}
              </div>

              <div className="mt-3 space-y-1.5 rounded-lg border border-surface-800 bg-surface-950/60 p-2.5 text-xs">
                <p className="text-surface-300">
                  <strong className="text-surface-100">Suggested Gear:</strong> {boss.recommendedGear}
                </p>
                <p className="text-surface-300">
                  <strong className="text-primary-300">
                    {profile.accountMode === 'ironman' ? 'Ironman: ' : 'Main: '}
                  </strong>
                  {profile.accountMode === 'ironman' ? boss.ironmanAdvice : boss.mainAdvice}
                </p>
              </div>

              {!req.met && (
                <div className="mt-2.5 flex flex-wrap gap-1 text-[11px]">
                  {req.missingSkills.map((ms) => (
                    <span key={ms.skill} className="badge preset-tonal-warning">
                      Rec {ms.required} {ms.skill} ({ms.current})
                    </span>
                  ))}
                  {req.missingQuests.map((mq) => (
                    <span key={mq} className="badge preset-tonal-error">
                      Quest: {mq}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

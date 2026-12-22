import { useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, Shield, Sparkles, Swords, Target } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { GEAR_ITEMS, GEAR_SLOT_LABELS } from '../data/gear';
import { evaluateRequirements } from '../lib/recommender';
import { getWikiUrl } from '../lib/wiki';
import type { CombatStyle, GearSlot } from '../types/osrs';

const STYLE_TABS: Array<{ id: CombatStyle; label: string }> = [
  { id: 'melee', label: 'Melee' },
  { id: 'ranged', label: 'Ranged' },
  { id: 'magic', label: 'Magic' },
];

const SLOT_ORDER: GearSlot[] = [
  'weapon',
  'head',
  'chest',
  'legs',
  'cape',
  'neck',
  'gloves',
  'boots',
  'offhand',
  'ring',
];

export function GearView() {
  const { profile, toggleGear } = useProfile();
  const [style, setStyle] = useState<CombatStyle>('melee');

  const styleItems = GEAR_ITEMS.filter((i) => i.style === style);
  const ownedSet = new Set(profile.ownedGear);

  return (
    <div className="space-y-5">
      <div className="osrs-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div className="flex items-center gap-2">
          {STYLE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStyle(tab.id)}
              className={`btn btn-sm gap-1.5 text-xs ${
                style === tab.id ? 'preset-filled-primary-500 font-semibold' : 'preset-tonal-surface'
              }`}
            >
              {tab.id === 'melee' && <Swords className="h-3.5 w-3.5" />}
              {tab.id === 'ranged' && <Target className="h-3.5 w-3.5" />}
              {tab.id === 'magic' && <Sparkles className="h-3.5 w-3.5" />}
              {tab.label}
            </button>
          ))}
        </div>

        <p className="flex items-center gap-1.5 text-xs text-surface-300">
          <Shield className="h-3.5 w-3.5 text-primary-400" />
          Showing{' '}
          <strong className="text-primary-300">
            {profile.accountMode === 'ironman' ? 'Ironman' : 'Main (GE)'}
          </strong>{' '}
          acquisition paths. Click any item to mark owned.
        </p>
      </div>

      <div className="space-y-5">
        {SLOT_ORDER.map((slot) => {
          const slotItems = styleItems
            .filter((i) => i.slot === slot)
            .sort((a, b) => a.tier - b.tier);
          if (slotItems.length === 0) return null;

          const highestOwnedTier = slotItems.reduce(
            (max, item) => (ownedSet.has(item.id) ? Math.max(max, item.tier) : max),
            0,
          );
          const nextUpgrade = slotItems.find(
            (item) => !ownedSet.has(item.id) && item.tier > highestOwnedTier,
          );

          return (
            <section key={slot} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold tracking-wide text-primary-300 uppercase">
                  {GEAR_SLOT_LABELS[slot]}
                </h2>
                {nextUpgrade && (
                  <span className="text-xs text-surface-400">
                    Next Upgrade: <strong className="text-primary-200">{nextUpgrade.name}</strong>
                  </span>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {slotItems.map((item) => {
                  const owned = ownedSet.has(item.id);
                  const isNext = nextUpgrade?.id === item.id;
                  const req = evaluateRequirements(item.requires, profile);

                  return (
                    <article
                      key={item.id}
                      className={`rounded-xl p-4 transition ${
                        isNext
                          ? 'osrs-panel-gold'
                          : owned
                            ? 'osrs-panel border-success-600/40 bg-success-950/15'
                            : 'osrs-panel'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleGear(item.id)}
                          className="flex items-start gap-2 text-left"
                        >
                          {owned ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-surface-500" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3
                                className={`font-display text-sm font-bold ${
                                  owned ? 'text-success-300' : 'text-surface-50'
                                }`}
                              >
                                {item.name}
                              </h3>
                              {isNext && (
                                <span className="badge preset-filled-primary-500 text-[10px] font-bold">
                                  Next Upgrade
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-surface-400 uppercase">
                              Tier {item.tier} • {item.stage}
                            </span>
                          </div>
                        </button>

                        <a
                          href={getWikiUrl(item.wikiTitle)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-icon btn-icon-sm preset-tonal-primary"
                          title={`Open ${item.name} on OSRS Wiki`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      <p className="mt-2 text-xs text-surface-200">{item.whyItMatters}</p>

                      <div className="mt-2.5 rounded-lg border border-surface-800 bg-surface-950/60 p-2.5 text-xs text-surface-300">
                        <span className="font-semibold text-primary-300">
                          {profile.accountMode === 'ironman' ? 'How to obtain: ' : 'How to get: '}
                        </span>
                        {profile.accountMode === 'ironman' ? item.ironmanSource : item.mainSource}
                      </div>

                      {!owned && !req.met && (
                        <div className="mt-2 flex flex-wrap gap-1 text-[11px]">
                          {req.missingSkills.map((ms) => (
                            <span key={ms.skill} className="badge preset-tonal-warning">
                              {ms.required} {ms.skill} ({ms.current})
                            </span>
                          ))}
                          {req.missingQuests.map((mq) => (
                            <span key={mq} className="badge preset-tonal-error">
                              {mq}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

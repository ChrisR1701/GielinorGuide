import { useState, type FormEvent } from 'react';
import { Switch } from '@skeletonlabs/skeleton-react';
import {
  CheckCircle2,
  Compass,
  Download,
  HelpCircle,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Upload,
  X,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PROFILE_PRESETS } from '../data/presets';
import { calculateCombatLevel, calculateTotalLevel } from '../lib/combat';
import { calculateAccountStage } from '../lib/recommender';

const STAGE_LABELS = {
  early: { label: 'Early Game', classes: 'preset-tonal-secondary' },
  mid: { label: 'Mid Game', classes: 'preset-tonal-primary' },
  late: { label: 'Late Game', classes: 'preset-tonal-warning' },
  endgame: { label: 'Endgame', classes: 'preset-tonal-tertiary' },
};

export function HeaderBar() {
  const {
    profile,
    isSyncing,
    syncError,
    syncRsn,
    setAccountMode,
    applyPreset,
    exportProfileJson,
    importProfileJson,
  } = useProfile();

  const [rsnInput, setRsnInput] = useState(profile.rsn);
  const [showDataModal, setShowDataModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const combatLevel = calculateCombatLevel(profile.skills);
  const totalLevel = calculateTotalLevel(profile.skills);
  const stage = calculateAccountStage(profile);
  const stageMeta = STAGE_LABELS[stage];

  const handleSync = async (e: FormEvent) => {
    e.preventDefault();
    await syncRsn(rsnInput);
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([exportProfileJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gielinor-guide-${profile.rsn || 'profile'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const res = importProfileJson(importText);
    if (res.ok) {
      setImportFeedback('Profile imported!');
      setImportText('');
      setTimeout(() => {
        setShowDataModal(false);
        setImportFeedback(null);
      }, 900);
    } else {
      setImportFeedback(res.error ?? 'Import failed.');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-surface-700/80 bg-surface-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand + Account Snapshot */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary-500/40 bg-primary-500/15 text-primary-300 shadow-inner">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold tracking-wide text-primary-300 sm:text-xl">
                  GielinorGuide
                </h1>
                <p className="text-xs text-surface-300">OSRS Progression Compass</p>
              </div>
            </div>

            <div className="hidden h-7 w-px bg-surface-700 sm:block" />

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className={`badge font-semibold ${stageMeta.classes}`}>
                {stageMeta.label}
              </span>
              <span className="badge preset-tonal-surface gap-1 font-medium text-surface-100">
                <Swords className="h-3.5 w-3.5 text-tertiary-400" />
                Cb {combatLevel}
              </span>
              <span className="badge preset-tonal-surface gap-1 font-medium text-surface-100">
                <Sparkles className="h-3.5 w-3.5 text-primary-400" />
                Total {totalLevel}
              </span>
              {typeof profile.combatAchievementCount === 'number' && (
                <span className="badge preset-tonal-surface font-medium text-surface-200">
                  CAs {profile.combatAchievementCount}
                </span>
              )}
            </div>
          </div>

          {/* RSN Sync + Mode Toggle + Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleSync} className="flex items-center gap-1.5">
              <input
                type="text"
                value={rsnInput}
                onChange={(e) => setRsnInput(e.target.value)}
                placeholder="Enter OSRS RSN..."
                aria-label="OSRS Username"
                className="input w-40 rounded-md border border-surface-700 bg-surface-900 px-3 py-1.5 text-sm text-surface-50 placeholder:text-surface-400 focus:border-primary-400 focus:outline-none sm:w-48"
              />
              <button
                type="submit"
                disabled={isSyncing}
                className="btn btn-sm preset-filled-primary-500 gap-1.5 font-semibold"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing...' : 'Sync'}
              </button>
            </form>

            {/* Main / Ironman Switch */}
            <div className="flex items-center gap-2 rounded-md border border-surface-700 bg-surface-900 px-2.5 py-1.5 text-xs">
              <span
                className={
                  profile.accountMode === 'main'
                    ? 'font-semibold text-primary-300'
                    : 'text-surface-400'
                }
              >
                Main
              </span>
              <Switch
                name="account-mode"
                checked={profile.accountMode === 'ironman'}
                onCheckedChange={(details) =>
                  setAccountMode(details.checked ? 'ironman' : 'main')
                }
                controlActive="bg-secondary-500"
                controlInactive="bg-surface-700"
              />
              <span
                className={`flex items-center gap-1 ${
                  profile.accountMode === 'ironman'
                    ? 'font-semibold text-secondary-300'
                    : 'text-surface-400'
                }`}
              >
                <Shield className="h-3 w-3" />
                Ironman
              </span>
            </div>

            {/* Starter Preset Selector */}
            <select
              aria-label="Load starter preset"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  applyPreset(e.target.value);
                  const chosen = PROFILE_PRESETS.find((p) => p.id === e.target.value);
                  if (chosen) setRsnInput(chosen.create().rsn);
                }
              }}
              className="select w-auto rounded-md border border-surface-700 bg-surface-900 px-2.5 py-1.5 text-xs text-surface-200 focus:border-primary-400"
            >
              <option value="" disabled>
                Presets...
              </option>
              {PROFILE_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowDataModal(true)}
              className="btn btn-sm preset-tonal-surface gap-1 text-xs"
              title="WikiSync Help & Backup / Import"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sync & Backup</span>
            </button>
          </div>
        </div>

        {/* Sync Feedback Strip */}
        {(syncError || profile.syncStatus?.message) && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-surface-700/70 bg-surface-900/90 px-3 py-1.5 text-xs">
            {syncError ? (
              <span className="text-error-300">{syncError}</span>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-surface-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-success-400" />
                <span>{profile.syncStatus?.message}</span>
                {profile.syncStatus?.wikiSync && (
                  <span className="badge preset-tonal-success text-[10px]">WikiSync ✓</span>
                )}
                {profile.syncStatus?.wom && (
                  <span className="badge preset-tonal-secondary text-[10px]">Hiscores / WOM ✓</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sync Help & Export/Import Modal */}
      {showDataModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setShowDataModal(false)}
        >
          <div
            className="osrs-panel-gold w-full max-w-lg rounded-xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-primary-300">
                In-Game Sync & Profile Backup
              </h2>
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                className="btn-icon btn-icon-sm preset-tonal-surface"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-surface-200">
              <div className="rounded-lg border border-primary-500/25 bg-surface-950/60 p-3.5">
                <h3 className="mb-1.5 font-semibold text-primary-300">
                  How to Auto-Import Quests, Diaries & Levels
                </h3>
                <ol className="list-inside list-decimal space-y-1 text-xs text-surface-300">
                  <li>
                    In <strong>RuneLite</strong>, open the <strong>Plugin Hub</strong> and enable{' '}
                    <strong>WikiSync</strong> (or use the official client’s built-in WikiSync).
                  </li>
                  <li>Log into OSRS once—WikiSync automatically syncs your quests, diaries, levels, and collection log.</li>
                  <li>
                    Enter your RSN in GielinorGuide and click <strong>Sync</strong>!
                  </li>
                </ol>
                <p className="mt-2 text-xs text-surface-400">
                  Don’t use WikiSync? GielinorGuide automatically falls back to OSRS Hiscores (via Wise Old Man) for levels & Boss KC, and lets you check off quests manually.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-surface-100">Export / Import Progress</span>
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="btn btn-sm preset-tonal-primary gap-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download JSON
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste exported GielinorGuide profile JSON here to restore..."
                  className="textarea w-full rounded-md border border-surface-700 bg-surface-950 p-2.5 font-mono text-xs text-surface-100"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-primary-300">{importFeedback ?? ''}</span>
                  <button
                    type="button"
                    onClick={handleImport}
                    disabled={!importText.trim()}
                    className="btn btn-sm preset-filled-secondary-500 gap-1.5 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

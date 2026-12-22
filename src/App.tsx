import { useState } from 'react';
import { Compass, GitBranch, Hammer, ScrollText, Shield, Skull } from 'lucide-react';
import { BossingView } from './components/BossingView';
import { GearView } from './components/GearView';
import { HeaderBar } from './components/HeaderBar';
import { JourneyMapView } from './components/JourneyMapView';
import { NextActionsView } from './components/NextActionsView';
import { QuestsView } from './components/QuestsView';
import { SkillingView } from './components/SkillingView';
import { ProfileProvider } from './context/ProfileContext';

type MainTab = 'journey' | 'next' | 'quests' | 'gear' | 'skilling' | 'bossing';

const NAV_TABS: Array<{ id: MainTab; label: string; icon: typeof Compass }> = [
  { id: 'journey', label: 'Upgrade Tree', icon: GitBranch },
  { id: 'next', label: 'What To Do Next', icon: Compass },
  { id: 'quests', label: 'Quests & Diaries', icon: ScrollText },
  { id: 'gear', label: 'Gear Ladders', icon: Shield },
  { id: 'skilling', label: 'Skilling Paths', icon: Hammer },
  { id: 'bossing', label: 'PvM & Bossing', icon: Skull },
];

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('journey');

  return (
    <ProfileProvider>
      <div className="flex min-h-screen flex-col">
        <HeaderBar />

        {/* Navigation Bar */}
        <nav className="border-b border-surface-800 bg-surface-900/70">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn btn-sm shrink-0 gap-1.5 text-xs transition ${
                    active
                      ? 'preset-filled-primary-500 font-bold shadow-sm'
                      : 'preset-tonal-surface text-surface-200 hover:text-primary-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {activeTab === 'journey' && <JourneyMapView />}
          {activeTab === 'next' && <NextActionsView />}
          {activeTab === 'quests' && <QuestsView />}
          {activeTab === 'gear' && <GearView />}
          {activeTab === 'skilling' && <SkillingView />}
          {activeTab === 'bossing' && <BossingView />}
        </main>

        {/* Footer */}
        <footer className="border-t border-surface-800/80 bg-surface-950/70 py-4 text-center text-xs text-surface-400">
          <div className="mx-auto max-w-7xl px-4">
            <strong>GielinorGuide</strong> — Built for Old School RuneScape progression. In-game sync powered by{' '}
            <a
              href="https://oldschool.runescape.wiki/w/RuneScape:WikiSync"
              target="_blank"
              rel="noreferrer"
              className="text-primary-400 hover:underline"
            >
              OSRS WikiSync
            </a>{' '}
            &{' '}
            <a
              href="https://wiseoldman.net/"
              target="_blank"
              rel="noreferrer"
              className="text-primary-400 hover:underline"
            >
              Wise Old Man
            </a>
            . All guide entries link directly to the{' '}
            <a
              href="https://oldschool.runescape.wiki/"
              target="_blank"
              rel="noreferrer"
              className="text-primary-400 hover:underline"
            >
              OSRS Wiki
            </a>
            .
          </div>
        </footer>
      </div>
    </ProfileProvider>
  );
}

export default App;

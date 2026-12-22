# GielinorGuide — OSRS Progression Compass

A 100% static **Old School RuneScape (OSRS)** progression guide built for **GitHub Pages** with **Vite, React, TypeScript, Tailwind CSS v4, and Skeleton UI** (custom `[data-theme="osrs"]` theme).

## Features

- **One-Click In-Game Sync (Zero Backend)**:
  - **RuneLite WikiSync** (`sync.runescape.wiki`): Auto-imports live skill levels, exact quest completion states (`Not Started` / `In Progress` / `Completed`), Achievement Diary tiers, Combat Achievements, and Collection Log gear unlocks.
  - **Wise Old Man API v2** (`api.wiseoldman.net`): Zero-setup CORS bridge to official Jagex Hiscores for exact XP, **Boss KC**, automatic **Main vs. Ironman** detection, and skill fallback if WikiSync isn't enabled yet.
- **"What To Do Next" Recommender**: Ranks quests, Achievement Diaries, gear upgrades, skilling milestones, and bosses with **AFK vs. Active** intensity filtering and **Main vs. Ironman** mode switching.
- **Pinned Goal Prerequisite Resolver**: Pin any major quest, diary, or boss to see its full prerequisite checklist and progress bar.
- **Unlocked Dailies & Runs Strip**: Tracks Birdhouses, Herb/Tree runs, Farming Contracts, Battlestaves, Miscellania, and Tears of Guthix—auto-filtered by your account's unlocks.
- **Gear Ladders, 23-Skill Guides & PvM Boss Ladder**: Curated Early → Endgame paths with every single item, quest, boss, and method verified against `oldschool.runescape.wiki`.

## Local Development

```bash
npm install
npm run dev
```

## Testing & OSRS Wiki Verification

```bash
# Run unit & data-integrity tests
npm test

# Verify every built-in wikiTitle exists on oldschool.runescape.wiki
npm run verify:wiki

# Build static production bundle (dist/)
npm run build
```

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml`, which automatically runs tests, builds `dist/`, and deploys to GitHub Pages on every push to `main`.

1. Push this repository to GitHub (`main` branch).
2. In your repository settings, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Your live site will publish to `https://chrisr1701.github.io/GielinorGuide/`.

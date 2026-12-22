import { BOSSES } from '../src/data/bosses';
import { DAILIES } from '../src/data/dailies';
import { GEAR_ITEMS } from '../src/data/gear';
import { ACCOUNT_MILESTONES } from '../src/data/milestones';
import { DIARIES, QUESTS } from '../src/data/quests';
import { SKILL_GUIDES } from '../src/data/skills';

const WIKI_API = 'https://oldschool.runescape.wiki/api.php';
const USER_AGENT = 'GielinorGuide/1.0 (https://github.com/ChrisR1701/GielinorGuide)';

function collectAllWikiTitles(): string[] {
  const titles = new Set<string>();
  for (const q of QUESTS) titles.add(q.wikiTitle);
  for (const d of DIARIES) titles.add(d.wikiTitle);
  for (const m of ACCOUNT_MILESTONES) titles.add(m.wikiTitle);
  for (const g of GEAR_ITEMS) titles.add(g.wikiTitle);
  for (const b of BOSSES) titles.add(b.wikiTitle);
  for (const daily of DAILIES) titles.add(daily.wikiTitle);
  for (const s of SKILL_GUIDES) {
    titles.add(s.wikiTitle);
    for (const bracket of s.brackets) {
      titles.add(bracket.wikiTitle);
    }
  }
  return Array.from(titles).sort();
}

interface MediaWikiQueryResponse {
  query?: {
    pages?: Record<
      string,
      {
        title: string;
        missing?: string;
        invalid?: string;
      }
    >;
  };
}

async function verifyBatch(batch: string[]): Promise<string[]> {
  const params = new URLSearchParams({
    action: 'query',
    titles: batch.join('|'),
    redirects: '1',
    format: 'json',
  });

  const res = await fetch(`${WIKI_API}?${params.toString()}`, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!res.ok) {
    throw new Error(`OSRS Wiki API returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as MediaWikiQueryResponse;
  const pages = Object.values(data.query?.pages ?? {});
  const missing: string[] = [];

  for (const page of pages) {
    if ('missing' in page || 'invalid' in page) {
      missing.push(page.title);
    }
  }
  return missing;
}

async function main() {
  const allTitles = collectAllWikiTitles();
  console.log(`Verifying ${allTitles.length} unique OSRS Wiki titles against ${WIKI_API}...`);

  const missingTitles: string[] = [];
  const batchSize = 40;

  for (let i = 0; i < allTitles.length; i += batchSize) {
    const batch = allTitles.slice(i, i + batchSize);
    const missing = await verifyBatch(batch);
    missingTitles.push(...missing);
  }

  if (missingTitles.length > 0) {
    console.error('\nERROR: The following wikiTitle entries do not exist on oldschool.runescape.wiki:');
    for (const title of missingTitles) {
      console.error(`  - ${title}`);
    }
    process.exit(1);
  }

  console.log(`SUCCESS: All ${allTitles.length} OSRS Wiki titles verified!`);
}

main().catch((err) => {
  console.error('Wiki verification failed:', err);
  process.exit(1);
});

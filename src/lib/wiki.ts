const WIKI_BASE = 'https://oldschool.runescape.wiki/w/';

/**
 * Builds a canonical Old School RuneScape Wiki URL from a verified page title
 * and optional section anchor.
 */
export function getWikiUrl(wikiTitle: string, wikiAnchor?: string): string {
  const normalized = wikiTitle.trim().replace(/\s+/g, '_');
  const encodedTitle = encodeURIComponent(normalized).replace(/%2F/g, '/').replace(/%3A/g, ':');
  if (!wikiAnchor) {
    return `${WIKI_BASE}${encodedTitle}`;
  }
  const normalizedAnchor = wikiAnchor.trim().replace(/\s+/g, '_');
  return `${WIKI_BASE}${encodedTitle}#${encodeURIComponent(normalizedAnchor)}`;
}

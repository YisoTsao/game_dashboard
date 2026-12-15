import type { CoreCheck, ServiceStatus, StatusLevel, StatusReport } from './types';
import { CORE_CHECKS } from './types';

/** Design tokens shared by the 3D hero and the HTML UI. See docs/STYLE_GUIDE.md ("Starlight Arcade"). */
export const NIGHT = '#0B0A1F';
export const NIGHT_2 = '#15133A';
export const STARLIGHT = '#F4F1FF';

export const STATUS_COLORS: Record<StatusLevel, string> = {
  ok: '#3DDC97',
  warn: '#FFC857',
  down: '#FF5C7A',
  unknown: '#8C93BF',
  unused: '#3A3864',
};

export const STATUS_LABELS: Record<StatusLevel, string> = {
  ok: '正常',
  warn: '注意',
  down: '異常',
  unknown: '未知',
  unused: '未使用',
};

export const STATUS_EMOJI: Record<StatusLevel, string> = {
  ok: '✓',
  warn: '!',
  down: '✕',
  unknown: '?',
  unused: '–',
};

const RANK: Record<StatusLevel, number> = { down: 4, warn: 3, unknown: 2, ok: 1, unused: 0 };

/** The worst level in a list, ignoring "unused". Returns "unused" when nothing is used. */
export function worstLevel(levels: StatusLevel[]): StatusLevel {
  return levels.reduce<StatusLevel>((acc, l) => (RANK[l] > RANK[acc] ? l : acc), 'unused');
}

/**
 * The three checks behind a game's light, or undefined for a check the game does not have.
 * playable = its link answers 200, db = Supabase database answers, render = Render service is up.
 */
export function coreChecks(report: StatusReport | undefined, gameId: string): Record<CoreCheck, ServiceStatus | undefined> {
  const g = report?.games[gameId];
  const used = (s: ServiceStatus | undefined) => (s && s.level !== 'unused' ? s : undefined);
  return { playable: report?.sites?.[gameId], db: used(g?.supabase), render: used(g?.render) };
}

/**
 * A game's light (燈號):
 * - 正常 ok: the site opens, and every server or database it uses answers. A site with no server or
 *   database is 正常 as soon as it opens.
 * - 注意 warn: it works but something is off (a server that should stay awake was asleep, a deploy in
 *   progress, a page that answers but is not a web page).
 * - 異常 down: the site does not open, or a server or database it uses is down, failing or paused.
 * - 未檢查 unknown: no check result yet, or nothing could be checked.
 * A check that could not run (no key, shown grey as 未知) does not change the light, and a service the
 * game does not use does not count. Other services (Vercel, GitHub) show in the panel only.
 */
export function gameLevel(report: StatusReport | undefined, gameId: string): StatusLevel {
  if (!report) return 'unknown';
  const checks = coreChecks(report, gameId);
  const levels = CORE_CHECKS.map((k) => checks[k]?.level).filter(Boolean) as StatusLevel[];
  const known = levels.filter((l) => l !== 'unknown');
  if (known.length === 0) return 'unknown';
  return worstLevel(known);
}

/** Hours since the report was written, or undefined without one. */
export function reportAgeHours(report: StatusReport | undefined, now = Date.now()): number | undefined {
  if (!report?.generatedAt) return undefined;
  const t = Date.parse(report.generatedAt);
  return Number.isNaN(t) ? undefined : (now - t) / 3_600_000;
}

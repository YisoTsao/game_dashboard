import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { GAMES, UPTIME_AUDITED } from './data/games';
import { STATUS_COLORS, STATUS_EMOJI, STATUS_LABELS, coreChecks, gameLevel } from './theme';
import type { StatusLevel, UptimeNote } from './types';
import { SERVICE_KEYS, SERVICE_LABELS } from './types';
import { CoreLamps, StatusPill, playLabel } from './ui/bits';
import { Emblem, LogoMark } from './ui/Emblem';
import { GameCard } from './ui/GameCard';
import { GameDrawer } from './ui/GameDrawer';
import { useStatus } from './useStatus';

const CrystalOrbit = lazy(() => import('./scene/CrystalOrbit'));

type Filter = 'all' | 'game' | 'web' | 'attention';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'game', label: '遊戲' },
  { id: 'web', label: '網頁' },
  { id: 'attention', label: '需要注意' },
];
const LEGEND: StatusLevel[] = ['ok', 'warn', 'down', 'unknown', 'unused'];
const AUTOPLAY_MS = 7000;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

export default function App() {
  const { state, reload } = useStatus();
  const report = state.kind === 'ready' ? state.report : undefined;
  const reducedMotion = usePrefersReducedMotion();

  const [featuredId, setFeaturedId] = useState(GAMES[0].id);
  const [autoplay, setAutoplay] = useState(!reducedMotion);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  const levels = useMemo(() => Object.fromEntries(GAMES.map((g) => [g.id, gameLevel(report, g.id)])), [report]);
  const counts = useMemo(() => {
    const c: Record<StatusLevel, number> = { ok: 0, warn: 0, down: 0, unknown: 0, unused: 0 };
    for (const g of GAMES) c[levels[g.id]]++;
    return c;
  }, [levels]);

  // The hero cycles through the games until someone picks one.
  useEffect(() => {
    if (!autoplay || openId) return;
    const t = setInterval(() => {
      setFeaturedId((id) => GAMES[(GAMES.findIndex((g) => g.id === id) + 1) % GAMES.length].id);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [autoplay, openId]);

  const pick = useCallback((id: string) => {
    setAutoplay(false);
    setFeaturedId(id);
  }, []);
  const open = useCallback(
    (id: string) => {
      pick(id);
      setOpenId(id);
    },
    [pick],
  );
  const step = (d: number) => {
    const i = GAMES.findIndex((g) => g.id === featuredId);
    pick(GAMES[(i + d + GAMES.length) % GAMES.length].id);
  };

  const featured = GAMES.find((g) => g.id === featuredId) ?? GAMES[0];
  const opened = GAMES.find((g) => g.id === openId) ?? null;
  const shown = GAMES.filter((g) =>
    filter === 'all' ? true : filter === 'attention' ? ['warn', 'down'].includes(levels[g.id]) : g.kind === filter,
  );

  return (
    <div className="app">
      <div className="sky" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <LogoMark />
          <div>
            <h1>
              Yiso Arcade <span>遊戲大廳</span>
            </h1>
            <p className="muted small">
              {GAMES.filter((g) => g.kind === 'game').length} 款遊戲 · {GAMES.filter((g) => g.kind === 'web').length} 個網頁
            </p>
          </div>
        </div>
        <div className="scoreboard" aria-label="燈號統計">
          {(['ok', 'warn', 'down', 'unknown'] as StatusLevel[]).map((l) => (
            <span key={l} className="score" style={{ ['--c' as string]: STATUS_COLORS[l] }} title={STATUS_LABELS[l]}>
              <b>{counts[l]}</b>
              <span>{STATUS_LABELS[l]}</span>
            </span>
          ))}
          <button className="btn btn-ghost" onClick={reload}>
            ↻ 重新整理
          </button>
        </div>
      </header>

      <StatusNote state={state} />

      <section className="hero" aria-label="精選">
        <div className="hero-stage">
          <SceneBoundary fallback={<HeroFallback color={featured.color} glyph={featured.glyph} />}>
            <Suspense fallback={<HeroFallback color={featured.color} glyph={featured.glyph} />}>
              <CrystalOrbit games={GAMES} report={report} featuredId={featuredId} onPick={pick} reducedMotion={reducedMotion} />
            </Suspense>
          </SceneBoundary>
        </div>
        <div className="hero-info" style={{ ['--game' as string]: featured.color }} key={featured.id}>
          <span className="eyebrow">{autoplay ? '精選輪播' : '你選的'}</span>
          <h2>{featured.name}</h2>
          {featured.tagline && <p className="hero-tag">{featured.tagline}</p>}
          <div className="card-row">
            <StatusPill level={levels[featured.id]} />
            <span className="tag">{featured.kind === 'game' ? '遊戲' : '網頁'}</span>
          </div>
          <CoreLamps game={featured} core={report ? coreChecks(report, featured.id) : undefined} />
          <div className="hero-actions">
            {featured.playUrl && (
              <a className="btn btn-play btn-lg" href={featured.playUrl} target="_blank" rel="noreferrer">
                ▶ {playLabel(featured)}
              </a>
            )}
            <button className="btn btn-ghost btn-lg" onClick={() => open(featured.id)}>
              查看狀態
            </button>
          </div>
          <div className="pager">
            <button className="icon-btn" onClick={() => step(-1)} aria-label="上一個">
              ‹
            </button>
            {GAMES.map((g) => (
              <button
                key={g.id}
                className={`pager-dot ${g.id === featuredId ? 'is-on' : ''}`}
                style={{ ['--game' as string]: g.color }}
                onClick={() => pick(g.id)}
                aria-label={g.name}
                aria-current={g.id === featuredId}
              />
            ))}
            <button className="icon-btn" onClick={() => step(1)} aria-label="下一個">
              ›
            </button>
          </div>
        </div>
      </section>

      <main>
        <section className="library" aria-label="全部作品">
          <div className="section-head">
            <h2>全部作品</h2>
            <div className="tabs" role="tablist">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  className={`tab ${filter === f.id ? 'is-on' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          {shown.length === 0 ? (
            <p className="empty">目前沒有需要注意的作品 ✦</p>
          ) : (
            <div className="grid">
              {shown.map((g) => (
                <GameCard
                  key={g.id}
                  game={g}
                  level={levels[g.id]}
                  core={report ? coreChecks(report, g.id) : undefined}
                  featured={g.id === featuredId}
                  onOpen={() => open(g.id)}
                />
              ))}
            </div>
          )}
        </section>

        <UptimeBoard onOpen={open} />

        {report?.platforms && (
          <section className="platforms" aria-label="平台狀態">
            <h2>平台狀態</h2>
            <div className="platform-row">
              {SERVICE_KEYS.map((k) => {
                const p = report.platforms![k];
                return (
                  <a key={k} className="platform" href={p.link} target="_blank" rel="noreferrer" title={p.detail}>
                    <i style={{ background: STATUS_COLORS[p.level] }} aria-hidden="true" />
                    {SERVICE_LABELS[k]}
                    <span className="sr-only">：{STATUS_LABELS[p.level]}</span>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="legend">
        {LEGEND.map((l) => (
          <span key={l}>
            <i style={{ background: STATUS_COLORS[l] }} aria-hidden="true">
              {STATUS_EMOJI[l]}
            </i>
            {STATUS_LABELS[l]}
          </span>
        ))}
      </footer>

      {opened && (
        <GameDrawer
          game={opened}
          statuses={report?.games[opened.id]}
          core={report ? coreChecks(report, opened.id) : undefined}
          level={levels[opened.id]}
          platforms={report?.platforms}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

/** Warnings from the hand-written uptime audit, grouped so a shared problem shows once. */
function UptimeBoard({ onOpen }: { onOpen: (id: string) => void }) {
  const groups = useMemo(() => {
    const map = new Map<string, { note: UptimeNote; games: typeof GAMES }>();
    for (const g of GAMES)
      for (const u of g.uptime ?? []) {
        if (u.level === 'ok') continue;
        const key = `${u.label}|${u.detail}`;
        const entry = map.get(key) ?? { note: u, games: [] };
        entry.games.push(g);
        map.set(key, entry);
      }
    return [...map.values()];
  }, []);
  const okCount = GAMES.filter((g) => (g.uptime ?? []).every((u) => u.level === 'ok')).length;

  return (
    <section className="uptime-board" aria-label="不停機健檢">
      <div className="section-head">
        <h2>不停機健檢</h2>
        <span className="muted small">
          {UPTIME_AUDITED} 檢查 · {okCount} / {GAMES.length} 個作品沒有休眠問題
        </span>
      </div>
      {groups.length === 0 ? (
        <p className="empty">所有作品都不會因為閒置而停機 ✦</p>
      ) : (
        <ul className="uptime-cards">
          {groups.map(({ note, games }) => (
            <li key={note.label + note.detail} className={`uptime-card lvl-${note.level}`}>
              <div className="uptime-card-head">
                <i style={{ background: STATUS_COLORS[note.level] }} aria-hidden="true">
                  {STATUS_EMOJI[note.level]}
                </i>
                <strong>{note.label}</strong>
              </div>
              <p>{note.detail}</p>
              <div className="uptime-games">
                {games.map((g) => (
                  <button key={g.id} className="chip-btn" onClick={() => onOpen(g.id)} style={{ ['--game' as string]: g.color }}>
                    <Emblem color={g.color} glyph={g.glyph} size={20} />
                    {g.name}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function HeroFallback({ color, glyph }: { color: string; glyph: string }) {
  return (
    <div className="hero-fallback">
      <Emblem color={color} glyph={glyph} size={160} />
    </div>
  );
}

/** If WebGL is unavailable the hero falls back to the emblem instead of breaking the page. */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StatusNote({ state }: { state: ReturnType<typeof useStatus>['state'] }) {
  if (state.kind === 'ready')
    return <p className="checked">上次檢查：{new Date(state.report.generatedAt).toLocaleString('zh-TW', { hour12: false })}</p>;
  if (state.kind === 'loading') return <p className="checked">讀取狀態中…</p>;
  if (state.kind === 'missing')
    return (
      <p className="checked warn">
        還沒有 status.json。請執行 <code>npm run status</code>。
      </p>
    );
  return <p className="checked warn">讀取狀態失敗：{state.message}</p>;
}

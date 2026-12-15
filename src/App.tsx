import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Cover } from './art/covers';
import { GAMES, UPTIME_AUDITED } from './data/games';
import { STATUS_COLORS, STATUS_EMOJI, STATUS_LABELS, coreChecks, gameLevel, reportAgeHours } from './theme';
import type { Game, StatusLevel, StatusReport, UptimeNote } from './types';
import { SERVICE_KEYS, SERVICE_LABELS } from './types';
import { CoreLamps, StatusPill, playLabel } from './ui/bits';
import { LogoMark } from './ui/Logo';
import { GameCard } from './ui/GameCard';
import { Icon } from './ui/icons';
import { ProjectPanel } from './ui/ProjectPanel';
import { useStatus } from './useStatus';

type View = 'overview' | 'game' | 'web' | 'monitor';
const VIEWS: { id: View; label: string; icon: string; title: string; hash: string }[] = [
  { id: 'overview', label: '總覽', icon: 'home', title: '專案總覽', hash: '' },
  { id: 'game', label: '遊戲', icon: 'gamepad', title: '遊戲', hash: 'games' },
  { id: 'web', label: '網頁', icon: 'monitor', title: '網頁', hash: 'web' },
  { id: 'monitor', label: '服務監控', icon: 'pulse', title: '服務監控', hash: 'monitor' },
];
type Kind = 'all' | 'game' | 'web';
const COUNTS: { level: StatusLevel; label: string }[] = [
  { level: 'ok', label: '正常' },
  { level: 'warn', label: '注意' },
  { level: 'down', label: '異常' },
  { level: 'unknown', label: '未檢查' },
];
const AUTOPLAY_MS = 6000;

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** The open view lives in the address (#games, #web, #monitor) so a link can open it. */
function viewFromHash(): View {
  const h = window.location.hash.replace('#', '');
  return VIEWS.find((v) => v.hash && v.hash === h)?.id ?? 'overview';
}

export default function App() {
  const { state, reload } = useStatus();
  const report = state.kind === 'ready' ? state.report : undefined;
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const narrow = useMedia('(max-width: 1100px)');

  const [view, setView] = useState<View>(viewFromHash);
  const [selectedId, setSelectedId] = useState(GAMES[0].id);
  const [heroIndex, setHeroIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [kind, setKind] = useState<Kind>('all');
  const [query, setQuery] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setView(viewFromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (v: View) => {
    setView(v);
    const hash = VIEWS.find((x) => x.id === v)!.hash;
    history.replaceState(null, '', hash ? `#${hash}` : window.location.pathname + window.location.search);
  };

  const levels = useMemo(() => Object.fromEntries(GAMES.map((g) => [g.id, gameLevel(report, g.id)])) as Record<string, StatusLevel>, [report]);
  const counts = useMemo(() => {
    const c: Record<StatusLevel, number> = { ok: 0, warn: 0, down: 0, unknown: 0, unused: 0 };
    for (const g of GAMES) c[levels[g.id]]++;
    return c;
  }, [levels]);
  const gameCount = GAMES.filter((g) => g.kind === 'game').length;
  const webCount = GAMES.length - gameCount;

  // The hero banner cycles through every project until someone steps it by hand.
  useEffect(() => {
    if (!autoplay || reducedMotion || view !== 'overview') return;
    const t = setInterval(() => setHeroIndex((i) => (i + 1) % GAMES.length), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [autoplay, reducedMotion, view]);
  const showHero = (i: number) => {
    setAutoplay(false);
    setHeroIndex((i + GAMES.length) % GAMES.length);
  };

  const select = useCallback(
    (id: string) => {
      setSelectedId(id);
      if (narrow) requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }));
    },
    [narrow, reducedMotion],
  );

  const selected = GAMES.find((g) => g.id === selectedId) ?? GAMES[0];
  const heroGame = GAMES[heroIndex];
  const effectiveKind: Kind = view === 'game' ? 'game' : view === 'web' ? 'web' : kind;
  const q = query.trim().toLowerCase();
  const shown = GAMES.filter(
    (g) =>
      (effectiveKind === 'all' || g.kind === effectiveKind) &&
      (!q || [g.name, g.tagline, ...(g.tags ?? [])].some((s) => s?.toLowerCase().includes(q))),
  );
  const pageTitle = VIEWS.find((v) => v.id === view)!.title;
  const kindTabs: [Kind, string][] = [
    ['all', `全部 (${GAMES.length})`],
    ['game', `遊戲 (${gameCount})`],
    ['web', `網頁 (${webCount})`],
  ];

  return (
    <div className="app">
      <header className="topnav">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            go('overview');
          }}
        >
          <LogoMark size={38} />
          <span className="brand-name">
            Yiso Arcade <b>V2</b> 遊戲大廳
          </span>
        </a>
        <nav className="nav" aria-label="主選單">
          {VIEWS.map((v) => (
            <button key={v.id} className={`nav-item ${view === v.id ? 'is-on' : ''}`} aria-current={view === v.id ? 'page' : undefined} onClick={() => go(v.id)}>
              <Icon name={v.icon} />
              {v.label}
            </button>
          ))}
        </nav>
        <div className="nav-right">
          <button className="btn btn-ghost btn-sm" onClick={reload}>
            <Icon name="refresh" size={16} /> 重新整理
          </button>
          <span className="me">
            <span className="avatar" aria-hidden="true">
              Y
            </span>
            Yiso
          </span>
        </div>
      </header>

      <div className="layout">
        <main className="main">
          <div className="page-head">
            <h1>{pageTitle}</h1>
            <span className="page-sub">
              {gameCount} 款遊戲 · {webCount} 個網頁
            </span>
            <div className="counts" aria-label="燈號統計">
              {COUNTS.map((c) => (
                <span key={c.level} className="count" style={{ ['--c' as string]: STATUS_COLORS[c.level] }}>
                  <i aria-hidden="true" />
                  {c.label} <b>{counts[c.level]}</b>
                </span>
              ))}
            </div>
          </div>
          <StatusNote state={state} />

          {view === 'overview' && (
            <section className="hero" aria-roledescription="輪播" aria-label="精選作品" style={{ ['--game' as string]: heroGame.color }}>
              {GAMES.map((g, i) => (
                <div key={g.id} className={`hero-slide ${i === heroIndex ? 'is-on' : ''}`} aria-hidden={i !== heroIndex}>
                  <Cover gameId={g.id} color={g.color} glyph={g.glyph} src={g.cover} />
                </div>
              ))}
              <div className="hero-shade" />
              <div className="hero-copy" key={heroGame.id}>
                <h2 className="hero-title">{heroGame.name}</h2>
                {heroGame.tagline && <p className="hero-tag">{heroGame.tagline}</p>}
                <div className="hero-actions">
                  {heroGame.playUrl && (
                    <a className="btn btn-play btn-lg" href={heroGame.playUrl} target="_blank" rel="noreferrer">
                      <Icon name="gamepad" /> {playLabel(heroGame)} <Icon name="chevron" size={16} />
                    </a>
                  )}
                  <button className="btn btn-glass btn-lg" onClick={() => select(heroGame.id)}>
                    <Icon name="chart" /> 查看狀態
                  </button>
                </div>
              </div>
              <button className="hero-arrow prev" onClick={() => showHero(heroIndex - 1)} aria-label="上一個">
                <Icon name="chevronLeft" size={22} />
              </button>
              <button className="hero-arrow next" onClick={() => showHero(heroIndex + 1)} aria-label="下一個">
                <Icon name="chevron" size={22} />
              </button>
              <div className="hero-dots">
                {GAMES.map((g, i) => (
                  <button key={g.id} className={`dot ${i === heroIndex ? 'is-on' : ''}`} onClick={() => showHero(i)} aria-label={g.name} aria-current={i === heroIndex} />
                ))}
              </div>
            </section>
          )}

          {view === 'monitor' ? (
            <Monitor levels={levels} report={report} onSelect={select} />
          ) : (
            <section className="library" aria-label={view === 'overview' ? '全部作品' : pageTitle}>
              <div className="section-head">
                <h2 className="bar-title">{view === 'overview' ? '全部作品' : `全部${pageTitle}`}</h2>
                <label className="search">
                  <Icon name="search" size={16} />
                  <span className="sr-only">搜尋作品</span>
                  <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋作品名稱（例如：迷霧之森、象棋、行程）" />
                </label>
                {view === 'overview' && (
                  <div className="tabs" role="group" aria-label="類型">
                    {kindTabs.map(([k, label]) => (
                      <button key={k} className={`tab ${kind === k ? 'is-on' : ''}`} aria-pressed={kind === k} onClick={() => setKind(k)}>
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {shown.length === 0 ? (
                <p className="empty">找不到符合「{query}」的作品。</p>
              ) : (
                <div className="grid">
                  {shown.map((g) => (
                    <GameCard key={g.id} game={g} level={levels[g.id]} selected={g.id === selectedId} onSelect={() => select(g.id)} />
                  ))}
                </div>
              )}
            </section>
          )}

          <footer className="legend">
            {(['ok', 'warn', 'down', 'unknown', 'unused'] as StatusLevel[]).map((l) => (
              <span key={l}>
                <i style={{ background: STATUS_COLORS[l] }} aria-hidden="true">
                  {STATUS_EMOJI[l]}
                </i>
                {STATUS_LABELS[l]}
              </span>
            ))}
          </footer>
        </main>

        <div className="side" ref={panelRef}>
          <ProjectPanel key={selected.id} game={selected} level={levels[selected.id]} report={report} />
        </div>
      </div>
    </div>
  );
}

/** How the light is decided, in plain words. Keep in step with gameLevel() in theme.ts. */
const LIGHT_RULES: [StatusLevel, string][] = [
  ['ok', '網站打得開，而且有用到的伺服器和資料庫都有回應。不需要伺服器的網站，打得開就算正常。象棋對戰的伺服器允許睡覺，沒被暫停、版本正常就算正常。'],
  ['warn', '能用但有狀況：迷霧之森的伺服器應該一直醒著卻在睡、正在部署、或網址有回應但不是網頁。'],
  ['down', '網站打不開或回錯誤、伺服器掛了或被暫停、資料庫連不上或被暫停。'],
  ['unknown', '還沒有檢查結果。缺金鑰而查不到的項目顯示灰色，不影響燈號；沒用到的服務也不算。'],
];

/** 服務監控: every project's light and lamps, shared uptime problems, and the providers' own status. */
function Monitor({ levels, report, onSelect }: { levels: Record<string, StatusLevel>; report?: StatusReport; onSelect: (id: string) => void }) {
  const groups = useMemo(() => {
    const map = new Map<string, { note: UptimeNote; games: Game[] }>();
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
    <>
      <section className="block" aria-label="燈號一覽">
        <h2 className="bar-title">燈號一覽</h2>
        <ul className="status-rows">
          {GAMES.map((g) => (
            <li key={g.id}>
              <button className="status-row" onClick={() => onSelect(g.id)}>
                <span className="row-thumb">
                  <Cover gameId={g.id} color={g.color} glyph={g.glyph} src={g.cover} />
                </span>
                <span className="row-name">{g.name}</span>
                <StatusPill level={levels[g.id]} small />
                <CoreLamps game={g} core={report ? coreChecks(report, g.id) : undefined} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="block" aria-label="燈號怎麼判斷">
        <h2 className="bar-title">燈號怎麼判斷</h2>
        <ul className="light-rules">
          {LIGHT_RULES.map(([level, text]) => (
            <li key={level}>
              <StatusPill level={level} small />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="block" aria-label="不停機健檢">
        <div className="section-head">
          <h2 className="bar-title">不停機健檢</h2>
          <span className="muted small">
            {UPTIME_AUDITED} 檢查 · {okCount} / {GAMES.length} 個作品沒有休眠問題
          </span>
        </div>
        {groups.length === 0 ? (
          <p className="empty">所有作品都不會因為閒置而停機。</p>
        ) : (
          <ul className="uptime-cards">
            {groups.map(({ note, games }) => (
              <li key={note.label + note.detail} className={`uptime-card lvl-${note.level}`}>
                <strong>
                  <i style={{ background: STATUS_COLORS[note.level] }} aria-hidden="true">
                    {STATUS_EMOJI[note.level]}
                  </i>
                  {note.label}
                </strong>
                <p>{note.detail}</p>
                <div className="chips">
                  {games.map((g) => (
                    <button key={g.id} className="chip chip-btn" onClick={() => onSelect(g.id)}>
                      {g.name}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {report?.platforms && (
        <section className="block" aria-label="平台狀態">
          <h2 className="bar-title">平台狀態</h2>
          <div className="chips">
            {SERVICE_KEYS.map((k) => {
              const p = report.platforms![k];
              return (
                <a key={k} className="chip platform" href={p.link} target="_blank" rel="noreferrer" title={p.detail}>
                  <i style={{ background: STATUS_COLORS[p.level] }} aria-hidden="true" />
                  {SERVICE_LABELS[k]}
                  <span className="sr-only">：{STATUS_LABELS[p.level]}</span>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

function StatusNote({ state }: { state: ReturnType<typeof useStatus>['state'] }) {
  if (state.kind === 'ready') {
    const when = new Date(state.report.generatedAt).toLocaleString('zh-TW', { hour12: false });
    if (state.report.demo) return <p className="checked warn">預覽用的示範燈號，不是真的檢查結果。</p>;
    const age = reportAgeHours(state.report) ?? 0;
    if (age > 24)
      return (
        <p className="checked warn">
          上次檢查：{when}（已經 {Math.floor(age)} 小時，GitHub 的自動檢查可能延遲了）
        </p>
      );
    return <p className="checked">上次檢查：{when}（GitHub 每 30 分鐘自動檢查一次，實際可能延遲）</p>;
  }
  if (state.kind === 'loading') return <p className="checked">讀取狀態中…</p>;
  if (state.kind === 'missing')
    return <p className="checked warn">還沒有檢查結果。GitHub 上的自動檢查跑過一次後，燈號就會亮。</p>;
  return <p className="checked warn">讀取狀態失敗：{state.message}</p>;
}

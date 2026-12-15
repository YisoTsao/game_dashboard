import { useEffect, useRef } from 'react';
import { UPTIME_AUDITED } from '../data/games';
import { STATUS_COLORS, STATUS_EMOJI, STATUS_LABELS } from '../theme';
import type { CoreCheck, Game, ServiceKey, ServiceStatus, StatusLevel } from '../types';
import { CORE_CHECKS, CORE_LABELS, SERVICE_KEYS, SERVICE_LABELS } from '../types';
import { StatusPill, playLabel, shortUrl } from './bits';
import { Emblem } from './Emblem';

/** Services shown under the light's checks (db = Supabase, render = Render), so not repeated below. */
const CORE_SERVICES: ServiceKey[] = ['supabase', 'render'];

interface Props {
  game: Game;
  statuses?: Record<ServiceKey, ServiceStatus>;
  /** The three checks behind the light (undefined = the game does not use it). */
  core?: Record<CoreCheck, ServiceStatus | undefined>;
  /** The game's light. */
  level: StatusLevel;
  platforms?: Record<ServiceKey, ServiceStatus>;
  onClose: () => void;
}

/** Side sheet (bottom sheet on phones) with everything about one game. */
export function GameDrawer({ game, statuses, core, level, platforms, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const paused = Object.values(core ?? {}).some((s) => s?.paused);

  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${game.name} 的狀態`}
        style={{ ['--game' as string]: game.color }}
      >
        <header className="drawer-head">
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="關閉">
            ✕
          </button>
          <Emblem color={game.color} glyph={game.glyph} size={72} />
          <div>
            <h2>{game.name}</h2>
            {game.tagline && <p className="muted">{game.tagline}</p>}
          </div>
        </header>

        {game.playUrl && (
          <a className="btn btn-play btn-wide" href={game.playUrl} target="_blank" rel="noreferrer">
            ▶ {playLabel(game)}
            <span className="btn-sub">{shortUrl(game.playUrl)}</span>
          </a>
        )}
        {!game.confirmed && <p className="note">這款是從 Vercel 專案清單新加入的，服務對應還沒確認。確認後把 src/data/games.ts 的 confirmed 改成 true。</p>}

        <section className="drawer-sec">
          <div className="sec-title">
            <h3>燈號</h3>
            <StatusPill level={level} paused={paused} />
          </div>
          <p className="muted small">三項都正常才是綠燈：遊戲可玩、資料庫連線、Render 服務。</p>
          <ul className="svc-list">
            {CORE_CHECKS.map((k) => {
              const st = core?.[k];
              const used = k === 'playable' ? !!game.playUrl : !!game.services[k === 'db' ? 'supabase' : 'render'];
              return (
                <ServiceRow
                  key={k}
                  label={CORE_LABELS[k]}
                  st={st ?? { level: used ? 'unknown' : 'unused', detail: used ? '尚未檢查。' : '這款不使用。' }}
                  platform={k === 'db' ? platforms?.supabase : k === 'render' ? platforms?.render : undefined}
                />
              );
            })}
          </ul>
        </section>

        {game.uptime && game.uptime.length > 0 && (
          <section className="drawer-sec">
            <div className="sec-title">
              <h3>不停機設定</h3>
              <span className="muted small">{UPTIME_AUDITED} 健檢</span>
            </div>
            <ul className="uptime-list">
              {game.uptime.map((u) => (
                <li key={u.label} className={`uptime lvl-${u.level}`}>
                  <i style={{ background: STATUS_COLORS[u.level] }} aria-hidden="true">
                    {STATUS_EMOJI[u.level]}
                  </i>
                  <div>
                    <strong>{u.label}</strong>
                    <p>{u.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="drawer-sec">
          <div className="sec-title">
            <h3>其他服務</h3>
            <span className="muted small">不影響燈號</span>
          </div>
          <ul className="svc-list">
            {SERVICE_KEYS.filter((k) => !CORE_SERVICES.includes(k)).map((k) => (
              <ServiceRow
                key={k}
                label={SERVICE_LABELS[k]}
                st={
                  statuses?.[k] ?? {
                    level: game.services[k] ? 'unknown' : 'unused',
                    detail: game.services[k] ? '尚未檢查。' : '這款不使用。',
                  }
                }
                platform={platforms?.[k]}
              />
            ))}
          </ul>
        </section>

        {game.repo && (
          <a className="repo-link" href={`https://github.com/${game.repo}`} target="_blank" rel="noreferrer">
            GitHub · {game.repo} ↗
          </a>
        )}
      </aside>
    </>
  );
}

function ServiceRow({ label, st, platform }: { label: string; st: ServiceStatus; platform?: ServiceStatus }) {
  return (
    <li className={`svc lvl-${st.level}`}>
      <i className="svc-dot" style={{ background: STATUS_COLORS[st.level] }} title={STATUS_LABELS[st.level]} aria-hidden="true">
        {STATUS_EMOJI[st.level]}
      </i>
      <div className="svc-body">
        <div className="svc-head">
          <strong>{label}</strong>
          <span className="svc-lvl">
            {st.paused ? '已暫停' : STATUS_LABELS[st.level]}
            {st.source === 'ping' && ' · 免金鑰'}
          </span>
        </div>
        {st.level !== 'unused' && <div className="svc-detail">{st.detail}</div>}
        {st.level !== 'unused' && platform && (platform.level === 'warn' || platform.level === 'down') && (
          <div className="svc-platform">
            {label} 平台事件：{platform.detail}
          </div>
        )}
        {st.needs && st.needs.length > 0 && (
          <div className="svc-needs">
            {st.level === 'unknown' ? '需要：' : '更完整的檢查可加：'}
            {st.needs.map((n) => (
              <code key={n}>{n}</code>
            ))}
          </div>
        )}
        {st.link && st.level !== 'unused' && (
          <a className="svc-link" href={st.link} target="_blank" rel="noreferrer">
            查看 ↗
          </a>
        )}
      </div>
    </li>
  );
}

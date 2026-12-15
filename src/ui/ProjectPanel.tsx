import type { ReactNode } from 'react';
import { Cover } from '../art/covers';
import { UPTIME_AUDITED } from '../data/games';
import { STATUS_COLORS, STATUS_EMOJI, STATUS_LABELS, coreChecks } from '../theme';
import type { Game, ServiceKey, ServiceStatus, StatusLevel, StatusReport } from '../types';
import { SERVICE_KEYS, SERVICE_LABELS } from '../types';
import { playLabel, shortUrl } from './bits';
import { Icon } from './icons';

interface Props {
  game: Game;
  level: StatusLevel;
  report?: StatusReport;
}

interface Row {
  icon: string;
  label: string;
  st: ServiceStatus;
}

/** Right-hand panel: the selected game's cover, services, deployment and latest check. */
export function ProjectPanel({ game, level, report }: Props) {
  const statuses = report?.games[game.id];
  const core = report ? coreChecks(report, game.id) : undefined;
  const unchecked = (used: boolean): ServiceStatus => ({ level: used ? 'unknown' : 'unused', detail: used ? '尚未檢查' : '不使用' });

  // The three checks behind the light, then the host the page is served from.
  const rows: Row[] = [
    { icon: 'gamepad', label: game.kind === 'game' ? '遊戲可玩' : '網頁可開', st: core?.playable ?? unchecked(!!game.playUrl) },
    { icon: 'db', label: '資料庫連線', st: core?.db ?? unchecked(!!game.services.supabase) },
    { icon: 'server', label: 'Render 伺服器', st: core?.render ?? unchecked(!!game.services.render) },
  ];
  const host: ServiceKey | undefined = game.services.vercel ? 'vercel' : game.services.githubPages ? 'githubPages' : undefined;
  if (host) rows.push({ icon: 'globe', label: `${SERVICE_LABELS[host]} 部署`, st: statuses?.[host] ?? unchecked(true) });

  const platform = [game.services.vercel && 'Vercel', game.services.githubPages && 'GitHub Pages', game.services.render && 'Render']
    .filter(Boolean)
    .join(' + ');
  const deploy: [string, ReactNode][] = [
    ['部署平台', platform || '—'],
    ['專案名稱', game.services.vercel?.project ?? game.repo?.split('/')[1] ?? '—'],
    [
      '網址',
      game.playUrl ? (
        <a href={game.playUrl} target="_blank" rel="noreferrer">
          {shortUrl(game.playUrl)} <Icon name="external" size={13} />
        </a>
      ) : (
        '—'
      ),
    ],
  ];
  if (game.services.supabase) deploy.push(['資料庫', `Supabase · ${game.services.supabase.name ?? game.services.supabase.projectRef}`]);
  if (game.services.render?.url) deploy.push(['伺服器', shortUrl(game.services.render.url)]);
  if (game.repo)
    deploy.push([
      '原始碼',
      <a href={`https://github.com/${game.repo}`} target="_blank" rel="noreferrer">
        {game.repo} <Icon name="external" size={13} />
      </a>,
    ]);

  const checked = SERVICE_KEYS.map((k) => [k, statuses?.[k]] as const).filter(([, s]) => s && s.level !== 'unused') as [ServiceKey, ServiceStatus][];
  const site = report?.sites?.[game.id];
  const time = report ? new Date(report.generatedAt).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }) : '';

  return (
    <aside className="panel" aria-label={`${game.name} 的專案資訊`} style={{ ['--game' as string]: game.color }}>
      <h2 className="panel-title">專案資訊</h2>

      <div className="panel-game">
        <div className="panel-thumb">
          <Cover gameId={game.id} color={game.color} glyph={game.glyph} src={game.cover} />
        </div>
        <div>
          <h3>{game.name}</h3>
          {game.tagline && <p className="muted small">{game.tagline}</p>}
          <div className="chips">
            <span className="chip">{game.kind === 'game' ? '遊戲' : '網頁'}</span>
            {game.tags?.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
            {!game.confirmed && <span className="chip chip-todo">待確認</span>}
          </div>
        </div>
      </div>

      {game.playUrl && (
        <a className="btn btn-play btn-wide" href={game.playUrl} target="_blank" rel="noreferrer">
          <Icon name="gamepad" /> {playLabel(game)} <Icon name="chevron" size={16} />
        </a>
      )}

      <section className="panel-sec">
        <h3 className="sec-title">
          <Icon name="pulse" /> 服務狀態
          <span className="sec-aside">
            燈號：<b style={{ color: STATUS_COLORS[level] }}>{STATUS_LABELS[level]}</b>
          </span>
        </h3>
        <ul className="svc-list">
          {rows.map((r) => (
            <li key={r.label} className={`svc lvl-${r.st.level}`}>
              <Icon name={r.icon} />
              <span className="svc-name">{r.label}</span>
              <span className="svc-pill" style={{ ['--c' as string]: STATUS_COLORS[r.st.level] }}>
                <i aria-hidden="true" />
                {r.st.paused ? '已暫停' : STATUS_LABELS[r.st.level]}
              </span>
              <span className="svc-detail" title={r.st.detail}>
                {r.st.detail}
              </span>
              {r.st.link && r.st.level !== 'unused' ? (
                <a className="svc-go" href={r.st.link} target="_blank" rel="noreferrer" aria-label={`開啟 ${r.label} 的頁面`}>
                  <Icon name="chevron" size={16} />
                </a>
              ) : (
                <span className="svc-go" />
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-sec">
        <h3 className="sec-title">
          <Icon name="box" /> 部署資訊
        </h3>
        <dl className="kv">
          {deploy.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {game.uptime && game.uptime.length > 0 && (
        <section className="panel-sec">
          <h3 className="sec-title">
            <Icon name="moon" /> 不停機設定
            <span className="sec-aside">{UPTIME_AUDITED} 健檢</span>
          </h3>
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

      <section className="panel-sec">
        <h3 className="sec-title">
          <Icon name="clock" /> 最近檢查紀錄
        </h3>
        {!report ? (
          <p className="muted small">還沒有檢查結果。執行 npm run status 後會出現在這裡。</p>
        ) : (
          <ul className="log">
            {site && <LogRow time={time} label="網站" st={site} />}
            {checked.map(([k, s]) => (
              <LogRow key={k} time={time} label={SERVICE_LABELS[k]} st={s} />
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}

function LogRow({ time, label, st }: { time: string; label: string; st: ServiceStatus }) {
  return (
    <li>
      <i style={{ background: STATUS_COLORS[st.level] }} aria-hidden="true" />
      <span className="log-time">{time}</span>
      <span className="log-label">
        {label}：{STATUS_LABELS[st.level]}
      </span>
      <span className="log-detail" title={st.detail}>
        {st.detail}
      </span>
    </li>
  );
}

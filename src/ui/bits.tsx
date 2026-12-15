import { STATUS_COLORS, STATUS_EMOJI, STATUS_LABELS } from '../theme';
import type { CoreCheck, Game, ServiceStatus, StatusLevel } from '../types';
import { CORE_CHECKS } from '../types';

/** Status pill: colour + symbol + word, never colour alone. */
export function StatusPill({ level, paused, small }: { level: StatusLevel; paused?: boolean; small?: boolean }) {
  return (
    <span className={`pill ${small ? 'pill-sm' : ''}`} style={{ ['--c' as string]: STATUS_COLORS[level] }}>
      <span className="pill-dot" aria-hidden="true">
        {STATUS_EMOJI[level]}
      </span>
      {paused ? '已暫停' : STATUS_LABELS[level]}
    </span>
  );
}

const CORE_SHORT: Record<CoreCheck, string> = { playable: '可玩', db: '資料庫', render: '伺服器' };

/** The three checks behind the light, as small labelled lamps. */
export function CoreLamps({ game, core }: { game: Game; core?: Record<CoreCheck, ServiceStatus | undefined> }) {
  return (
    <ul className="lamps" aria-label="燈號檢查">
      {CORE_CHECKS.map((k) => {
        const used = k === 'playable' ? !!game.playUrl : !!game.services[k === 'db' ? 'supabase' : 'render'];
        const st = core?.[k];
        const level: StatusLevel = st?.level ?? (used ? 'unknown' : 'unused');
        return (
          <li key={k} className={`lamp lvl-${level}`} title={st?.detail ?? (used ? '尚未檢查' : '不使用')}>
            <i style={{ background: STATUS_COLORS[level] }} aria-hidden="true" />
            {CORE_SHORT[k]}
            <span className="sr-only">：{STATUS_LABELS[level]}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** "Play" link label by kind. */
export function playLabel(game: Game) {
  return game.kind === 'game' ? '進入遊戲' : '開啟網頁';
}

export function shortUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

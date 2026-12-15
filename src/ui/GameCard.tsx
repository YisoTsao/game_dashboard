import type { CoreCheck, Game, ServiceStatus, StatusLevel } from '../types';
import { CoreLamps, StatusPill, playLabel } from './bits';
import { Emblem } from './Emblem';

interface Props {
  game: Game;
  level: StatusLevel;
  core?: Record<CoreCheck, ServiceStatus | undefined>;
  featured: boolean;
  onOpen: () => void;
}

/** One game in the library grid: key art, emblem, light and the three lamps. */
export function GameCard({ game, level, core, featured, onOpen }: Props) {
  const paused = Object.values(core ?? {}).some((s) => s?.paused);
  return (
    <article className={`card lvl-${level} ${featured ? 'is-featured' : ''}`} style={{ ['--game' as string]: game.color }}>
      <button className="card-hit" onClick={onOpen} aria-label={`查看 ${game.name} 的狀態`} />
      <div className="card-art" aria-hidden="true">
        <span className="card-art-glyph">{game.glyph}</span>
      </div>
      <div className="card-body">
        <div className="card-head">
          <Emblem color={game.color} glyph={game.glyph} size={48} />
          <div className="card-title">
            <h3>{game.name}</h3>
            {game.tagline && <p>{game.tagline}</p>}
          </div>
        </div>
        <div className="card-row">
          <StatusPill level={level} paused={paused} small />
          <span className="tag">{game.kind === 'game' ? '遊戲' : '網頁'}</span>
          {!game.confirmed && <span className="tag tag-todo">待確認</span>}
        </div>
        <CoreLamps game={game} core={core} />
        <div className="card-actions">
          {game.playUrl && (
            <a className="btn btn-play" href={game.playUrl} target="_blank" rel="noreferrer">
              ▶ {playLabel(game)}
            </a>
          )}
          <button className="btn btn-ghost" onClick={onOpen}>
            詳情
          </button>
        </div>
      </div>
    </article>
  );
}

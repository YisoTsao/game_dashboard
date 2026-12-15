import { Cover } from '../art/covers';
import { STATUS_COLORS, STATUS_LABELS } from '../theme';
import type { Game, StatusLevel } from '../types';
import { Icon } from './icons';

interface Props {
  game: Game;
  level: StatusLevel;
  selected: boolean;
  onSelect: () => void;
}

/** One game in the library grid: cover art with the title on it, light, kind and tags. */
export function GameCard({ game, level, selected, onSelect }: Props) {
  return (
    <article className={`card lvl-${level} ${selected ? 'is-selected' : ''}`} style={{ ['--game' as string]: game.color }}>
      <button className="card-hit" onClick={onSelect} aria-pressed={selected} aria-label={`查看 ${game.name}`} />
      <div className="card-cover">
        <Cover gameId={game.id} color={game.color} glyph={game.glyph} src={game.cover} />
        <span className="cover-title">{game.name}</span>
        {!game.confirmed && <span className="card-flag">待確認</span>}
      </div>
      <div className="card-body">
        <div>
          <h3>{game.name}</h3>
          <p className="card-meta">
            <span className="meta-status" style={{ color: STATUS_COLORS[level] }}>
              <i style={{ background: STATUS_COLORS[level] }} aria-hidden="true" />
              {STATUS_LABELS[level]}
            </span>
            <span>· {game.kind === 'game' ? '遊戲' : '網頁'}</span>
            {game.tags && game.tags.length > 0 && <span>· {game.tags.join(' / ')}</span>}
          </p>
        </div>
        {game.playUrl && (
          <a className="icon-btn card-open" href={game.playUrl} target="_blank" rel="noreferrer" aria-label={`開啟 ${game.name}`}>
            <Icon name="external" />
          </a>
        )}
      </div>
    </article>
  );
}

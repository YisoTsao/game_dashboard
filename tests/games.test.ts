import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hasScene } from '../src/art/covers';
import { GAMES } from '../src/data/games';

describe('GAMES', () => {
  it('has unique ids', () => {
    const ids = GAMES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('opens every game over https', () => {
    for (const g of GAMES) if (g.playUrl) expect(g.playUrl, g.id).toMatch(/^https:\/\//);
  });

  it('gives every game a single-character glyph and a hex colour', () => {
    for (const g of GAMES) {
      expect([...g.glyph], g.id).toHaveLength(1);
      expect(g.color, g.id).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('points the xiangqi arena at its new domain', () => {
    const hall = GAMES.find((g) => g.id === 'xiangqi-arena');
    expect(hall?.playUrl).toBe('https://twilight.yisoapp.com/');
    expect(JSON.stringify(GAMES)).not.toContain('web-rose-sigma-54');
  });

  it('gives every game its own cover art or a cover image', () => {
    for (const g of GAMES) expect(hasScene(g.id) || !!g.cover, g.id).toBe(true);
  });

  it('ships every cover image it points to', () => {
    for (const g of GAMES) if (g.cover) expect(existsSync(`public/${g.cover}`), g.id).toBe(true);
  });
});

# Style guide: Starlight Arcade 星夜街機大廳

The dashboard is a game hall at night. Each game is a glowing crystal in a slowly turning ring; the page around it is dark glass and starlight. It should feel like the lobby of a game, not an admin console, while still showing the status lights clearly.

## Colour

| Token | Value | Use |
|---|---|---|
| Night | `#0B0A1F` → `#15133A` | Page background gradient |
| Starlight | `#F4F1FF` | Main text |
| Text 2 / 3 | `#B9B4E6` / `#8C87BD` | Secondary text, captions |
| Pink | `#FF5FA2` | Play buttons, active tab, brand accent |
| Cyan | `#4FD8FF` | Focus ring, links |
| Gold | `#FFD36E` | "待確認" tags and notes |
| Panel | `rgba(28,25,70,.62)` + blur | Cards, tabs, boards |

Each game has a **key colour** (`color` in `src/data/games.ts`). It tints the crystal, the card art, the emblem, the hero title glow and the drawer header. Pick colours that differ in hue from the others.

Status colours (from `src/theme.ts`): ok `#3DDC97`, warn `#FFC857`, down `#FF5C7A`, unknown `#8C93BF`, unused `#3A3864`. A status is always colour **plus** a symbol and a word (the pill), never colour alone.

## Type

Rubik for Latin and numbers, Noto Sans TC for Chinese. Titles are heavy (800–900); body 400–500. Numbers in the scoreboard use tabular figures.

## Shapes

- Hexagonal gem **emblem** per game (`src/ui/Emblem.tsx`) with one glyph character, e.g. 霧 for 迷霧之森.
- Rounded cards (20 px), pill buttons and tags, 12 px inner rows.
- Glass panels: translucent fill, thin lavender border, soft shadow.

## 3D hero

`src/scene/CrystalOrbit.tsx`: one elongated octahedron crystal per game on a ring, with a white core, an additive glow sprite and a status-coloured halo ring on a hexagonal pedestal. The featured game turns to the front. Background is drei `Stars` and `Sparkles`. The scene is lazy-loaded; if WebGL fails, the hero shows the game's emblem instead.

## Motion

Crystals float and the ring turns; the hero auto-cycles every 7 seconds until someone picks a game. Cards lift on hover. All motion stops when the visitor asks for reduced motion.

## Layout

1. Top bar: logo, title, light counts, refresh.
2. Hero: game info on the left, 3D crystals on the right (stacked on phones).
3. 全部作品: filter tabs and the card grid.
4. 不停機健檢: shared uptime problems, each with the games it affects.
5. 平台狀態 and the legend.

Details open in a drawer (right side on desktop, bottom sheet on phones).

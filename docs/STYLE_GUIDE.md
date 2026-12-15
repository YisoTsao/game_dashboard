# Style guide: Yiso Arcade V2 遊戲大廳

A game hall at night. The covers do the talking: every project gets illustrated key art, and the frame around it is a dark, calm console so the art and the status lights stand out.

## Layout

1. **Top menu**: arcade-cabinet logo, "Yiso Arcade V2 遊戲大廳", views 總覽 / 遊戲 / 網頁 / 服務監控, 重新整理, avatar.
2. **Page head**: page title, "N 款遊戲 · N 個網頁", and the light counts (正常 / 注意 / 異常 / 未檢查).
3. **Hero banner** (總覽 only): full-bleed cover art, big italic title, tagline, 進入遊戲 and 查看狀態. Cycles every 6 seconds until someone uses the arrows or dots.
4. **全部作品**: search box, kind tabs with counts, and a grid of cards (cover with the title on it, light dot, kind, genre tags, open-link button). Clicking a card selects it.
5. **專案資訊 panel** (right, sticky; below the content on narrow screens): cover thumbnail, tags, 進入遊戲, 服務狀態 rows, 部署資訊 table, 不停機設定, 最近檢查紀錄.
6. **服務監控** view: every project's light and lamps in rows, the shared 不停機健檢 warnings, and the providers' own status.

## Colour

| Token | Value | Use |
|---|---|---|
| Background | `#0C0B24` → `#12113A` | Page |
| Panel | `#15143A`, border `rgba(160,150,255,.32)` | Cards, panel, inputs |
| Text | `#F3F1FF` / `#B6B2E0` / `#8783B8` | Main / secondary / captions |
| Coral | `#FF5D6E` → `#FF8A5C` | Play buttons, active tab, selection, section bars |
| Violet | `#7B6CFF` | Active menu item, search focus |
| Cyan | `#4FD8FF` | Links, focus ring |
| Gold | `#FFD36E` | 待確認 |

Status colours come from `src/theme.ts`: ok `#3DDC97`, warn `#FFC857`, down `#FF5C7A`, unknown `#8C93BF`, unused `#3A3864`. A status always has a word next to its colour.

Each game's `color` tints its title glow, card hover and selection.

## Type

Rubik for Latin and numbers, Noto Sans TC for Chinese. Titles 800–900; game titles on covers are italic with a coloured drop shadow, like a game logo. Section titles carry a small slanted coral-to-violet bar.

## Cover art

`src/art/covers.tsx` draws one 16:9 scene per game in SVG: a sky, a few depth layers and one key object (the traveller in the misty forest, the floating cube island, the chess board with lanterns, the drifting car at sunset, the cat courier, the witch on her broom, the calorie plate, the infinite browser tunnel, Mount Fuji with a torii). Keep the left third fairly calm so the hero title reads over it. To use a real screenshot instead, put it in `public/covers/` and set `cover` on the game.

## Motion

Hero slides cross-fade; cards lift and their art zooms slightly on hover. Everything stops for reduced-motion visitors.

# Yiso Arcade V2 遊戲大廳

A night-time game hall (React + TypeScript + Vite) that lists Yiso's games, lets people jump straight into each one, and shows whether the services each one uses are working: Supabase, Resend, Render, Vercel, GitHub Actions and GitHub Pages. It also shows a hand-written "keep it running" audit (不停機健檢) of the keep-alive schedules and free-plan limits behind each game.

The page has a top menu (總覽 / 遊戲 / 網頁 / 服務監控), a hero banner that cycles through every project, a searchable grid of illustrated game cards, and a 專案資訊 panel on the right with the selected game's services, deployment details and latest check. Every game has its own cover art, drawn in SVG, except 拳花繚亂 (Brawl in Bloom), whose cover is an image made from the game's own art (`public/covers/`). See [docs/STYLE_GUIDE.md](docs/STYLE_GUIDE.md).

`docs/images/preview.png` still shows the old cartoon-island design.


## Run it

```bash
npm install
cp .env.example .env   # fill in the keys you have
npm run status         # checks every service, writes public/status.json
npm run dev            # http://localhost:5173
```

Other scripts: `npm test` (unit tests for the checks), `npm run build`, `npm run typecheck`.

## How it works

```
src/data/games.ts      the game list and which services each game uses  <- edit this
scripts/check-status.ts runs the checks in Node, writes public/status.json
src/status/checks.ts   one check per service
src/art/covers.tsx     cover art for each game, drawn in SVG
src/ui/                game card, 專案資訊 panel, icons, status pills and lamps
src/App.tsx            page layout: top menu, hero banner, library, 服務監控 view
.github/workflows/status.yml  runs the check every 30 min and deploys to GitHub Pages
```

API keys are only read by the Node script (locally from `.env`, in CI from GitHub secrets). The web page only reads the finished `status.json`, so keys never reach the browser. `status.json` contains status text only, but note it is public if the site is public.

## The light (燈號)

Rules, in the words shown on the 服務監控 page:

- **正常**: the site opens, and every server or database it uses answers. A site that needs no server or database is 正常 as soon as it opens.
- **注意**: it works but something is off: a server that should stay awake (`keepAwake`) was asleep, a deploy is in progress, or the link answers with something that is not a web page.
- **異常**: the site does not open or returns an error, or a server or database it uses is down, failing or paused.
- **未檢查**: no check result yet, or nothing could be checked.

A check that could not run (no key, shown grey as 未知) does not change the light, and a service the game does not use does not count. Other services (Resend, Vercel, GitHub Actions, GitHub Pages) still show in the panel but do not change the light. The rules live in `gameLevel()` in `src/theme.ts`.

| Check | How it is measured | Key needed |
|---|---|---|
| 遊戲可玩 playable | Opens `playUrl`. Must return **HTTP 200** with an HTML page. A 404, a login wall, or a host's "paused" page is 異常 | None |
| 資料庫連線 database | If the game sets `supabase.healthUrl`: calls the game's own `/health`, which must run a real query and answer `200 {"ok":true,"db":"ok"}` (503 `{"db":"error"}` = down). Any answer without a `db` field (404, a page that isn't JSON such as a 429 rate-limit page, or JSON that only reports the server, like 迷霧之森's `/health`) says nothing about the database, so it falls back to: with `SUPABASE_ACCESS_TOKEN`: management API `/v1/projects/<ref>/health?services=db`. Without it: calls `https://<ref>.supabase.co/rest/v1/` with the project's public `publishableKey` (set in games.ts). PostgREST answers by querying Postgres, so 200 means the DB connection works and 503 / `PGRST000-003` means it does not | None (uses the public key) |
| Render 服務, `keepAwake: true` | Pings `render.url` and times it (waits up to 70 s). An answer after 15 s means it was asleep, so the keep-alive is not working: 注意. With `RENDER_API_KEY` + `serviceId` it also reads the suspended flag and latest deploy | None, but `render.url` must be set |
| Render 服務, may sleep | Never pinged, because any request wakes a free instance and uses free hours. Reads the Render API only: not suspended and latest deploy live = 正常 (it wakes when a player comes) | `RENDER_API_KEY` + `serviceId`, else 未知 |

## When the check runs

`.github/workflows/status.yml` runs on every push to `main` and on a schedule (`7,37 * * * *`, every 30 minutes), then deploys the page with a fresh `status.json`. The repo is public, so Actions minutes are free. GitHub runs schedules on a best-effort basis: in December 2026 it ran about once or twice a day. The page says how old the result is and warns once it is over 24 hours old. A `stay-enabled` job re-enables the schedule on every scheduled run, because GitHub turns schedules off after 60 days without a commit.

## Statuses

| Status | Meaning |
|---|---|
| 正常 ok | The API says it is healthy, or the site answers (marked "ping" when only pinged) |
| 注意 warn | Building, pending, cancelled, or an unexpected state |
| 異常 down | Failed deploy, failed run, site not answering |
| 已暫停 paused | Shown as down with a "已暫停" label: Supabase project paused, Render service suspended, Vercel project paused |
| 未知 unknown | No credential to check it. The panel names the env var that would enable it. Does not change the light |
| 未使用 unused | The game does not use this service |

## What works without any key

- **Platform status (平台狀態)**: each provider's public status page (Supabase, Resend, Render, Vercel, and GitHub's Actions and Pages components). This shows whether the provider itself has an outage. It cannot tell you about your own project.
- **Site (網站)**: opens each game's `playUrl`. A down site shows as 異常. When a host serves its "paused" page instead of the game, it is flagged **已暫停**: Vercel `DEPLOYMENT_PAUSED`, Render "service suspended", Supabase HTTP 540.
- **Supabase project**: pings `https://<ref>.supabase.co/auth/v1/health`. HTTP 540 means the project is paused.
- **GitHub Actions / Pages**: the public API works for public repos.

A key is still needed for whatever a public URL cannot show: Resend domain status, a Render service that has no public URL, Vercel deployment state, and the exact Supabase status.

## What each check needs

| Service | Env var | What is checked | Without the key |
|---|---|---|---|
| Supabase | `SUPABASE_ACCESS_TOKEN` (one per account; set `tokenEnv` in games.ts for a second account) | Management API project status (`ACTIVE_HEALTHY`, `INACTIVE` = paused, …) | Pings `https://<ref>.supabase.co` (HTTP 540 = paused) |
| Resend | `RESEND_API_KEY` (full access) | Domain verification status | unknown |
| Render | `RENDER_API_KEY` + `serviceId` | Suspended flag and latest deploy | `keepAwake` servers: pings `url`. Others: unknown (never pinged) |
| Vercel | `VERCEL_TOKEN` (+ `VERCEL_TEAM_ID`) | Latest production deployment state | Pings `url` if set |
| GitHub Actions | `GH_STATUS_TOKEN` (optional) | Latest workflow run result | Works for public repos |
| GitHub Pages | `GH_STATUS_TOKEN` (optional) | Latest Pages build | Pings the Pages URL |

See `.env.example` for where to create each key.

## Deploy on GitHub Pages

1. Repo Settings → Pages → Source: **GitHub Actions**.
2. Settings → Secrets and variables → Actions: add the keys from `.env.example` you want.
3. Push to `main`, or run the "Check status and deploy" workflow by hand.

## Adding a game

Add an entry to `GAMES` in `src/data/games.ts` with a key `color`, a one-character `glyph` and genre `tags`. Then either add a scene for it in `src/art/covers.tsx`, or put a screenshot in `public/covers/` and set `cover: 'covers/<file>'`. Leave out services the game does not use. Set `confirmed: true` once the mapping is right. Add `uptime` notes for anything that can make it sleep (a Render free instance, a Supabase free project, a keep-alive workflow).

## Keeping games running (不停機健檢)

The `uptime` notes in `src/data/games.ts` are written by hand from the providers' dashboards and workflow history; `UPTIME_AUDITED` is the date of the last audit. Things that matter on free plans:

- **Render Free** spins a web service down after 15 minutes without traffic, and all free services in one workspace share 750 instance-hours a month. Two services awake 24/7 need about 1,490 hours, so they cannot both stay awake on the free plan.
- **GitHub scheduled workflows** are best-effort. A `*/10` keep-alive schedule ran only 2–3 times a day in December 2026, which is not enough to keep a Render instance awake. A pinger with a reliable schedule (for example a Cloudflare Worker cron trigger) works better.
- **Supabase Free** pauses a project after about a week without activity; a daily keep-alive query prevents that.
- **GitHub disables scheduled workflows** in a repo with no commits for 60 days, so keep-alive repos need a "stay enabled" job.

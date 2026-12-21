/**
 * Service checks. Runs in Node (scripts/check-status.ts), never in the browser,
 * so API keys stay on the server side.
 */
import type { Game, ServiceKey, ServiceStatus, StatusReport } from '../types';
import { SERVICE_KEYS } from '../types';

export type Env = Record<string, string | undefined>;
export type Fetch = typeof fetch;

const TIMEOUT_MS = 10_000;
/** Render free instances sleep and take up to about a minute to wake on the first request. */
const RENDER_WAKE_MS = 70_000;

interface Ctx {
  env: Env;
  fetch: Fetch;
}

async function request(ctx: Ctx, url: string, headers: Record<string, string> = {}, timeoutMs = TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await ctx.fetch(url, {
      headers: { 'user-agent': 'game-dashboard-status', ...headers },
      signal: ctrl.signal,
      redirect: 'follow',
    });
    let body: unknown = null;
    const text = await res.text();
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = text;
    }
    return { status: res.status, ok: res.ok, body, text, headers: res.headers };
  } finally {
    clearTimeout(timer);
  }
}

function errorStatus(err: unknown): ServiceStatus {
  const msg = err instanceof Error ? (err.name === 'AbortError' ? '逾時' : err.message) : String(err);
  return { level: 'down', detail: `連不上：${msg}`, source: 'api' };
}

/** Ping a public URL. Used when no API key is set. */
/** Recognise the "this project is paused / suspended" pages that hosts serve instead of the site. */
export function detectPausedPage(res: { status: number; text: string; headers: Headers }): string | null {
  const vercelErr = res.headers.get('x-vercel-error') ?? '';
  if (/DEPLOYMENT_PAUSED|DEPLOYMENT_DISABLED/i.test(vercelErr) || /DEPLOYMENT_PAUSED/.test(res.text))
    return 'Vercel 專案被暫停了。';
  const renderRouting = res.headers.get('x-render-routing') ?? '';
  if (/suspend/i.test(renderRouting) || (res.status >= 400 && /service (has been )?suspended/i.test(res.text)))
    return 'Render 伺服器被暫停了。';
  if (res.status === 540) return 'Supabase 專案被暫停了（HTTP 540）。';
  return null;
}

async function ping(ctx: Ctx, url: string, needs: string[], timeoutMs = TIMEOUT_MS): Promise<ServiceStatus> {
  try {
    const res = await request(ctx, url, {}, timeoutMs);
    const paused = detectPausedPage(res);
    if (paused) return { level: 'down', detail: paused, paused: true, source: 'ping', needs, link: url };
    if (res.status < 500) {
      return { level: 'ok', detail: `有回應（HTTP ${res.status}）。`, source: 'ping', needs, link: url };
    }
    return { level: 'down', detail: `回傳錯誤 HTTP ${res.status}。`, source: 'ping', needs, link: url };
  } catch (err) {
    return { ...errorStatus(err), source: 'ping', needs, link: url };
  }
}

function unknown(needs: string[], why: string): ServiceStatus {
  return { level: 'unknown', detail: why, source: 'none', needs };
}

// ---------------------------------------------------------------- Supabase (database connection)
/** Supabase management API statuses that mean the project is paused or gone. */
const SUPABASE_PAUSED = /INACTIVE|PAUSED|PAUSING|REMOVED|GOING_DOWN/;

/** PostgREST error codes that mean it could not reach Postgres. */
const PGRST_NO_DB = /"code"\s*:\s*"PGRST00[0-3]"/;
/** A Postgres SQLSTATE in the body (e.g. "42501" permission denied) proves the query reached the database. */
const PG_SQLSTATE = /"code"\s*:\s*"[0-9A-Z]{5}"/;

/**
 * Is the game's database reachable?
 *
 * - With `healthUrl`: the game's own /health route, which runs a real query. Preferred, because the
 *   query goes through the game's own connection. Falls back to the checks below while the route
 *   does not exist yet.
 * - With an access token: Supabase management API service health for "db".
 * - Without one: calls the project's REST API (PostgREST) with the public publishable key.
 *   PostgREST answers that request by querying Postgres, so a 200 means the database
 *   connection works, and a 503 / PGRST000-003 means PostgREST cannot reach it.
 */
async function checkSupabase(ctx: Ctx, cfg: NonNullable<Game['services']['supabase']>): Promise<ServiceStatus> {
  const tokenEnv = cfg.tokenEnv ?? 'SUPABASE_ACCESS_TOKEN';
  if (!cfg.projectRef) {
    return unknown(
      ['supabase.projectRef in games.ts', tokenEnv],
      `沒有設定 Supabase 專案代號${cfg.name ? `（${cfg.name}）` : ''}。`,
    );
  }
  const link = `https://supabase.com/dashboard/project/${cfg.projectRef}`;
  if (cfg.healthUrl) {
    const h = await gameHealth(ctx, cfg.healthUrl);
    if (h) return h;
    // The game has no /health yet: fall through to the Supabase checks below.
  }
  const token = ctx.env[tokenEnv];
  if (token) return { ...(await supabaseHealthApi(ctx, cfg.projectRef, token, tokenEnv)), link };
  if (cfg.publishableKey) return { ...(await supabaseRestProbe(ctx, cfg.projectRef, cfg.publishableKey, tokenEnv)), link };
  return {
    ...unknown(['supabase.publishableKey in games.ts', tokenEnv], '沒有可以測試資料庫連線的金鑰。'),
    link,
  };
}

/**
 * Calls the game's own health route, which runs a real query on its database.
 * Expected answer: 200 {"ok":true,"db":"ok"}, or 503 {"ok":false,"db":"error", ...}.
 * Only an answer with a `db` field speaks for the database. Anything else returns undefined, so the
 * caller uses the Supabase checks instead:
 * - 404 / 405: the route does not exist yet.
 * - JSON without `db` (e.g. 迷霧之森's /health, which only reports rooms and players and never
 *   queries the database).
 * - Not JSON (an SPA fallback page, or a 429 / Cloudflare challenge page when the server is
 *   rate limited): that says nothing about the database.
 */
async function gameHealth(ctx: Ctx, url: string): Promise<ServiceStatus | undefined> {
  try {
    const res = await request(ctx, url, { accept: 'application/json' }, RENDER_WAKE_MS);
    const paused = detectPausedPage(res);
    if (paused) return { level: 'down', detail: paused, paused: true, source: 'api', link: url };
    const body = typeof res.body === 'object' && res.body ? (res.body as { ok?: boolean; db?: unknown; error?: string }) : undefined;
    if (!body || typeof body.db !== 'string') return undefined;
    if (res.status === 200 && body.db === 'ok') return { level: 'ok', detail: '遊戲伺服器成功查詢資料庫（/health）。', source: 'api', link: url };
    const why = body.error ?? (body.db !== 'ok' ? body.db : `HTTP ${res.status}`);
    return { level: 'down', detail: `遊戲伺服器回報資料庫有問題（${why}）。`, source: 'api', link: url };
  } catch {
    // The server did not answer: that is the Render check's job, not proof the database is down.
    return undefined;
  }
}

async function supabaseHealthApi(ctx: Ctx, ref: string, token: string, tokenEnv: string): Promise<ServiceStatus> {
  const auth = { authorization: `Bearer ${token}` };
  try {
    const res = await request(ctx, `https://api.supabase.com/v1/projects/${ref}/health?services=db`, auth);
    if (res.status === 401 || res.status === 403 || res.status === 404)
      return {
        level: 'unknown',
        detail: `金鑰看不到這個專案（HTTP ${res.status}），可能在另一個 Supabase 帳號。`,
        source: 'api',
        needs: [tokenEnv],
      };
    const db = Array.isArray(res.body)
      ? (res.body as { name?: string; healthy?: boolean; status?: string }[]).find((x) => x.name === 'db')
      : undefined;
    if (res.ok && db?.healthy) return { level: 'ok', detail: '資料庫連線正常。', source: 'api' };
    // Not healthy: say why, and flag a paused project.
    const proj = await request(ctx, `https://api.supabase.com/v1/projects/${ref}`, auth);
    const status = String((proj.body as { status?: string })?.status ?? '');
    if (SUPABASE_PAUSED.test(status))
      return { level: 'down', detail: `專案被暫停了（${status}），要到 Supabase 後台恢復。`, paused: true, source: 'api' };
    const why = db?.status ?? (res.ok ? 'no db entry' : `HTTP ${res.status}`);
    return { level: 'down', detail: `資料庫不正常（${why}）。`, source: 'api' };
  } catch (err) {
    return errorStatus(err);
  }
}

async function supabaseRestProbe(ctx: Ctx, ref: string, key: string, tokenEnv: string): Promise<ServiceStatus> {
  const url = `https://${ref}.supabase.co/rest/v1/`;
  try {
    const res = await request(ctx, url, { apikey: key, accept: 'application/openapi+json' });
    if (res.status === 540) return { level: 'down', detail: '專案被暫停了（HTTP 540）。', paused: true, source: 'ping' };
    if (res.status === 200) return { level: 'ok', detail: '資料庫有回應（REST API）。', source: 'ping', needs: [tokenEnv] };
    if (res.status >= 500 || PGRST_NO_DB.test(res.text))
      return { level: 'down', detail: `REST API 連不到資料庫（HTTP ${res.status}）。`, source: 'ping', needs: [tokenEnv] };
    if (PG_SQLSTATE.test(res.text))
      return { level: 'ok', detail: `資料庫有回應（Postgres 回 HTTP ${res.status}）。`, source: 'ping', needs: [tokenEnv] };
    return {
      level: 'unknown',
      detail: `REST API 回 HTTP ${res.status}，看不出資料庫是否連得上。`,
      source: 'ping',
      needs: [tokenEnv],
    };
  } catch (err) {
    return { ...errorStatus(err), source: 'ping', needs: [tokenEnv] };
  }
}

// ---------------------------------------------------------------- Resend
async function checkResend(ctx: Ctx, cfg: NonNullable<Game['services']['resend']>): Promise<ServiceStatus> {
  const link = 'https://resend.com/domains';
  const key = ctx.env.RESEND_API_KEY;
  if (!key) return { ...unknown(['RESEND_API_KEY'], 'No Resend API key set.'), link };
  try {
    const res = await request(ctx, 'https://api.resend.com/domains', { authorization: `Bearer ${key}` });
    if (res.status === 401 || res.status === 403)
      return {
        level: 'unknown',
        detail: 'Key cannot list domains. Use a Resend key with "Full access".',
        source: 'api',
        needs: ['RESEND_API_KEY'],
        link,
      };
    if (!res.ok) return { level: 'down', detail: `Resend API returned HTTP ${res.status}.`, source: 'api', link };
    const domains = ((res.body as { data?: { name: string; status: string }[] })?.data ?? []);
    if (!cfg.domain) return { level: 'ok', detail: `API key works (${domains.length} domain(s)).`, source: 'api', link };
    const d = domains.find((x) => x.name === cfg.domain);
    if (!d) return { level: 'down', detail: `Domain ${cfg.domain} not found in Resend.`, source: 'api', link };
    if (d.status === 'verified') return { level: 'ok', detail: `${d.name} is verified.`, source: 'api', link };
    if (/failed|temporary_failure/.test(d.status))
      return { level: 'down', detail: `${d.name}: ${d.status}.`, source: 'api', link };
    return { level: 'warn', detail: `${d.name}: ${d.status}.`, source: 'api', link };
  } catch (err) {
    return { ...errorStatus(err), link };
  }
}

// ---------------------------------------------------------------- Render
/** A keep-awake server that takes longer than this to answer was asleep (a warm one answers in about a second). */
const RENDER_SLEPT_MS = 15_000;

/** Render API: suspended flag and latest deploy. Never wakes the service. */
async function renderApi(ctx: Ctx, serviceId: string, key: string, keyEnv: string, link: string): Promise<ServiceStatus> {
  try {
    const auth = { authorization: `Bearer ${key}`, accept: 'application/json' };
    const svc = await request(ctx, `https://api.render.com/v1/services/${serviceId}`, auth);
    if (svc.status === 401 || svc.status === 403 || svc.status === 404)
      return {
        level: 'unknown',
        detail: `Render API key 看不到這台伺服器（HTTP ${svc.status}），請檢查金鑰和 serviceId。`,
        source: 'api',
        needs: [keyEnv],
        link,
      };
    if (!svc.ok) return { level: 'down', detail: `Render API 回傳 HTTP ${svc.status}。`, source: 'api', link };
    if ((svc.body as { suspended?: string })?.suspended === 'suspended')
      return { level: 'down', detail: '伺服器被暫停了，要到 Render 後台恢復。', paused: true, source: 'api', link };
    const deploys = await request(ctx, `https://api.render.com/v1/services/${serviceId}/deploys?limit=1`, auth);
    const list = (deploys.body as { deploy?: { status: string } }[]) ?? [];
    const st = Array.isArray(list) ? list[0]?.deploy?.status : undefined;
    if (!st || st === 'live') return { level: 'ok', detail: st ? '最新版本已上線。' : '伺服器存在且沒被暫停。', source: 'api', link };
    if (/failed|canceled|deactivated/.test(st)) return { level: 'down', detail: `最新部署失敗（${st}）。`, source: 'api', link };
    return { level: 'warn', detail: `正在部署（${st}）。`, source: 'api', link };
  } catch (err) {
    return { ...errorStatus(err), link };
  }
}

/**
 * Is the Render server up?
 *
 * - keepAwake servers are pinged and timed: an answer after RENDER_SLEPT_MS means the server was
 *   asleep, so the keep-alive is not doing its job (注意).
 * - Other servers are allowed to sleep on the free plan. Any request would wake them and use free
 *   hours, so they are only read through the Render API (needs RENDER_API_KEY + serviceId). A sleeping
 *   server with a live deploy counts as 正常: the first player wakes it.
 */
async function checkRender(ctx: Ctx, cfg: NonNullable<Game['services']['render']>): Promise<ServiceStatus> {
  const keyEnv = cfg.tokenEnv ?? 'RENDER_API_KEY';
  const key = ctx.env[keyEnv];
  const link = cfg.serviceId ? `https://dashboard.render.com/web/${cfg.serviceId}` : 'https://dashboard.render.com';
  const api = key && cfg.serviceId ? await renderApi(ctx, cfg.serviceId, key, keyEnv, link) : undefined;
  const missing = [!cfg.serviceId && 'render.serviceId in games.ts', !key && keyEnv].filter(Boolean) as string[];

  if (!cfg.keepAwake) {
    if (api) return api.level === 'ok' ? { ...api, detail: `${api.detail}允許閒置休眠，有人玩時才叫醒，所以不去 ping 它。` } : api;
    return {
      ...unknown(missing, '這台允許休眠。為了不吵醒它、不多用免費時數，只用 Render API 檢查，但還沒設定金鑰。'),
      link,
    };
  }

  if (!cfg.url) return api ?? { ...unknown(['render.url in games.ts', ...missing], '沒有設定伺服器網址。'), link };
  if (api?.level === 'down') return api;
  const started = Date.now();
  const r = await ping(ctx, cfg.url, missing.filter((n) => n === keyEnv), RENDER_WAKE_MS);
  const secs = Math.round((Date.now() - started) / 1000);
  if (r.level !== 'ok') return { ...r, link };
  if (Date.now() - started > RENDER_SLEPT_MS)
    return {
      level: 'warn',
      detail: `伺服器原本在睡覺，花了 ${secs} 秒才醒。它應該一直醒著，保活排程可能沒在跑。`,
      source: 'ping',
      needs: r.needs,
      link,
    };
  if (api?.level === 'warn') return api;
  return { ...r, detail: `伺服器醒著，${Math.max(secs, 1)} 秒內回應。`, link };
}

// ---------------------------------------------------------------- Vercel
async function checkVercel(ctx: Ctx, cfg: NonNullable<Game['services']['vercel']>): Promise<ServiceStatus> {
  const tokenEnv = cfg.tokenEnv ?? 'VERCEL_TOKEN';
  const token = ctx.env[tokenEnv];
  const link = cfg.url;
  if (!token) {
    if (cfg.url) return ping(ctx, cfg.url, [tokenEnv]);
    return unknown([tokenEnv], '沒有設定 Vercel 金鑰。');
  }
  const team = ctx.env.VERCEL_TEAM_ID ? `&teamId=${encodeURIComponent(ctx.env.VERCEL_TEAM_ID)}` : '';
  const auth = { authorization: `Bearer ${token}` };
  try {
    const proj = await request(ctx, `https://api.vercel.com/v9/projects/${encodeURIComponent(cfg.project)}?${team.slice(1)}`, auth);
    if (proj.status === 404) return { level: 'down', detail: `找不到專案「${cfg.project}」（請檢查 VERCEL_TEAM_ID）。`, source: 'api', link };
    if (!proj.ok) return { level: 'down', detail: `Vercel API 回傳 HTTP ${proj.status}。`, source: 'api', link };
    const project = proj.body as { id: string; paused?: boolean; live?: boolean };
    if (project.paused) return { level: 'down', detail: 'Vercel 專案被暫停了。', paused: true, source: 'api', link };
    const id = project.id;
    const deps = await request(ctx, `https://api.vercel.com/v6/deployments?projectId=${id}&target=production&limit=1${team}`, auth);
    const d = (deps.body as { deployments?: { state?: string; readyState?: string; url?: string }[] })?.deployments?.[0];
    const state = d?.readyState ?? d?.state;
    if (!state) return { level: 'warn', detail: '還沒有正式版部署。', source: 'api', link };
    if (state === 'READY') return { level: 'ok', detail: '正式版已部署完成。', source: 'api', link };
    if (state === 'ERROR' || state === 'CANCELED') return { level: 'down', detail: `最新正式版部署：${state}。`, source: 'api', link };
    return { level: 'warn', detail: `最新正式版部署：${state}。`, source: 'api', link };
  } catch (err) {
    return { ...errorStatus(err), link };
  }
}

// ---------------------------------------------------------------- GitHub
function ghHeaders(ctx: Ctx) {
  const token = ctx.env.GH_STATUS_TOKEN || ctx.env.GITHUB_TOKEN;
  const h: Record<string, string> = { accept: 'application/vnd.github+json' };
  if (token) h.authorization = `Bearer ${token}`;
  return h;
}

async function checkActions(ctx: Ctx, cfg: NonNullable<Game['services']['githubActions']>): Promise<ServiceStatus> {
  const base = cfg.workflow
    ? `https://api.github.com/repos/${cfg.repo}/actions/workflows/${cfg.workflow}/runs`
    : `https://api.github.com/repos/${cfg.repo}/actions/runs`;
  const url = `${base}?per_page=1${cfg.branch ? `&branch=${encodeURIComponent(cfg.branch)}` : ''}`;
  const link = `https://github.com/${cfg.repo}/actions`;
  try {
    const res = await request(ctx, url, ghHeaders(ctx));
    if (res.status === 404 || res.status === 401 || res.status === 403)
      return {
        level: 'unknown',
        detail: `GitHub 回傳 HTTP ${res.status}（私人 repo 或次數限制）。`,
        source: 'api',
        needs: ['GH_STATUS_TOKEN'],
        link,
      };
    if (!res.ok) return { level: 'down', detail: `GitHub API 回傳 HTTP ${res.status}。`, source: 'api', link };
    const run = (res.body as { workflow_runs?: { status: string; conclusion: string | null; name: string; html_url: string }[] })
      ?.workflow_runs?.[0];
    if (!run) return { level: 'unused', detail: '沒有排程紀錄。', source: 'api', link };
    const name = run.name;
    if (run.status !== 'completed') return { level: 'warn', detail: `「${name}」${run.status}。`, source: 'api', link: run.html_url };
    if (run.conclusion === 'success') return { level: 'ok', detail: `「${name}」成功。`, source: 'api', link: run.html_url };
    if (run.conclusion === 'failure' || run.conclusion === 'timed_out' || run.conclusion === 'startup_failure')
      return { level: 'down', detail: `「${name}」${run.conclusion}。`, source: 'api', link: run.html_url };
    return { level: 'warn', detail: `「${name}」${run.conclusion}。`, source: 'api', link: run.html_url };
  } catch (err) {
    return { ...errorStatus(err), link };
  }
}

async function checkPages(ctx: Ctx, cfg: NonNullable<Game['services']['githubPages']>): Promise<ServiceStatus> {
  const [owner, name] = cfg.repo.split('/');
  const siteUrl = cfg.url ?? `https://${owner.toLowerCase()}.github.io/${name}/`;
  try {
    const res = await request(ctx, `https://api.github.com/repos/${cfg.repo}/pages/builds/latest`, ghHeaders(ctx));
    if (res.ok) {
      const st = (res.body as { status?: string })?.status;
      if (st === 'built') return { level: 'ok', detail: '最新版已上線。', source: 'api', link: siteUrl };
      if (st === 'errored') return { level: 'down', detail: '最新版建置失敗。', source: 'api', link: siteUrl };
      return { level: 'warn', detail: `Pages 建置：${st ?? '未知'}。`, source: 'api', link: siteUrl };
    }
  } catch {
    // fall through to a ping
  }
  // The builds endpoint needs auth, and Pages deployed from Actions have no "builds". Ping the site instead.
  return ping(ctx, siteUrl, ['GH_STATUS_TOKEN']);
}

// ---------------------------------------------------------------- platform status pages
/**
 * Public status pages (no key needed). They say whether the provider itself has an outage,
 * not whether one of your projects is paused.
 * Most use the Atlassian Statuspage JSON API; GitHub is read per component (Actions, Pages).
 */
export const PLATFORM_STATUS: Record<ServiceKey, { url: string; page: string; component?: string }> = {
  supabase: { url: 'https://status.supabase.com/api/v2/status.json', page: 'https://status.supabase.com' },
  resend: { url: 'https://resend-status.com/api/v2/status.json', page: 'https://resend-status.com' },
  render: { url: 'https://status.render.com/api/v2/status.json', page: 'https://status.render.com' },
  vercel: { url: 'https://www.vercel-status.com/api/v2/status.json', page: 'https://www.vercel-status.com' },
  githubActions: {
    url: 'https://www.githubstatus.com/api/v2/summary.json',
    page: 'https://www.githubstatus.com',
    component: 'Actions',
  },
  githubPages: {
    url: 'https://www.githubstatus.com/api/v2/summary.json',
    page: 'https://www.githubstatus.com',
    component: 'Pages',
  },
};

const INDICATOR: Record<string, ServiceStatus['level']> = { none: 'ok', minor: 'warn', major: 'down', critical: 'down', maintenance: 'warn' };
const COMPONENT: Record<string, ServiceStatus['level']> = {
  operational: 'ok',
  degraded_performance: 'warn',
  under_maintenance: 'warn',
  partial_outage: 'down',
  major_outage: 'down',
};

type StatusBody = {
  status?: { indicator?: string; description?: string };
  components?: { name: string; status: string }[];
  page?: { status?: string };
};

export async function checkPlatforms(ctx: Ctx): Promise<Record<ServiceKey, ServiceStatus>> {
  const cache = new Map<string, Promise<Awaited<ReturnType<typeof request>> | Error>>();
  const get = (url: string) => {
    if (!cache.has(url)) cache.set(url, request(ctx, url).catch((e: Error) => e));
    return cache.get(url)!;
  };
  const out = {} as Record<ServiceKey, ServiceStatus>;
  await Promise.all(
    SERVICE_KEYS.map(async (k) => {
      const cfg = PLATFORM_STATUS[k];
      const res = await get(cfg.url);
      const link = cfg.page;
      if (res instanceof Error || !res.ok || typeof res.body !== 'object' || !res.body) {
        out[k] = { level: 'unknown', detail: 'Status page could not be read.', source: 'api', link };
        return;
      }
      const body = res.body as StatusBody;
      if (cfg.component) {
        const c = body.components?.find((x) => x.name === cfg.component);
        const level = c ? (COMPONENT[c.status] ?? 'warn') : 'unknown';
        out[k] = { level, detail: c ? `${cfg.component}: ${c.status.replace(/_/g, ' ')}` : 'Component not listed.', source: 'api', link };
        return;
      }
      const ind = body.status?.indicator;
      if (ind) {
        out[k] = { level: INDICATOR[ind] ?? 'warn', detail: body.status?.description ?? ind, source: 'api', link };
        return;
      }
      // Instatus-style pages: { page: { status: "UP" | "HASISSUES" | "UNDERMAINTENANCE" } }
      const ps = body.page?.status;
      if (ps) {
        out[k] = { level: ps === 'UP' ? 'ok' : ps === 'UNDERMAINTENANCE' ? 'warn' : 'down', detail: ps, source: 'api', link };
        return;
      }
      out[k] = { level: 'unknown', detail: 'Unrecognised status page format.', source: 'api', link };
    }),
  );
  return out;
}

// ---------------------------------------------------------------- playable (live site)
/**
 * Is the game playable? Opens the game's own link and requires HTTP 200 with an HTML page.
 * A 404, a login wall (401/403) or a host's "paused" page all count as not playable.
 */
export async function checkSite(game: Game, ctx: Ctx): Promise<ServiceStatus | undefined> {
  if (!game.playUrl) return undefined;
  const link = game.playUrl;
  try {
    const res = await request(ctx, game.playUrl);
    const paused = detectPausedPage(res);
    if (paused) return { level: 'down', detail: paused, paused: true, source: 'ping', link };
    if (res.status !== 200) return { level: 'down', detail: `網頁回傳 HTTP ${res.status}，打不開。`, source: 'ping', link };
    const type = res.headers.get('content-type') ?? '';
    const looksHtml = /text\/html/i.test(type) || /<(!doctype html|html|body|div)\b/i.test(res.text);
    if (!looksHtml) return { level: 'warn', detail: '網址有回應，但內容不是網頁。', source: 'ping', link };
    return { level: 'ok', detail: '網頁正常打開（HTTP 200）。', source: 'ping', link };
  } catch (err) {
    return { ...errorStatus(err), source: 'ping', link };
  }
}

// ---------------------------------------------------------------- runner
const UNUSED: ServiceStatus = { level: 'unused', detail: '不使用' };

export async function checkGame(game: Game, ctx: Ctx): Promise<Record<ServiceKey, ServiceStatus>> {
  const s = game.services;
  const tasks: Record<ServiceKey, Promise<ServiceStatus>> = {
    supabase: s.supabase ? checkSupabase(ctx, s.supabase) : Promise.resolve(UNUSED),
    resend: s.resend ? checkResend(ctx, s.resend) : Promise.resolve(UNUSED),
    render: s.render ? checkRender(ctx, s.render) : Promise.resolve(UNUSED),
    vercel: s.vercel ? checkVercel(ctx, s.vercel) : Promise.resolve(UNUSED),
    githubActions: s.githubActions ? checkActions(ctx, s.githubActions) : Promise.resolve(UNUSED),
    githubPages: s.githubPages ? checkPages(ctx, s.githubPages) : Promise.resolve(UNUSED),
  };
  const out = {} as Record<ServiceKey, ServiceStatus>;
  await Promise.all(
    SERVICE_KEYS.map(async (k) => {
      out[k] = await tasks[k];
    }),
  );
  return out;
}

export async function checkAll(games: Game[], env: Env, fetchImpl: Fetch = fetch): Promise<StatusReport> {
  const ctx = { env, fetch: fetchImpl };
  const [entries, sites, platforms] = await Promise.all([
    Promise.all(games.map(async (g) => [g.id, await checkGame(g, ctx)] as const)),
    Promise.all(games.map(async (g) => [g.id, await checkSite(g, ctx)] as const)),
    checkPlatforms(ctx),
  ]);
  return {
    generatedAt: new Date().toISOString(),
    games: Object.fromEntries(entries),
    sites: Object.fromEntries(sites.filter(([, s]) => s)) as Record<string, ServiceStatus>,
    platforms,
  };
}

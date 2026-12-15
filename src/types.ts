/** The six services the dashboard knows how to check. */
export type ServiceKey =
  | 'supabase'
  | 'resend'
  | 'render'
  | 'vercel'
  | 'githubActions'
  | 'githubPages';

export const SERVICE_KEYS: ServiceKey[] = [
  'supabase',
  'resend',
  'render',
  'vercel',
  'githubActions',
  'githubPages',
];

export const SERVICE_LABELS: Record<ServiceKey, string> = {
  supabase: 'Supabase',
  resend: 'Resend',
  render: 'Render',
  vercel: 'Vercel',
  githubActions: 'GitHub Actions',
  githubPages: 'GitHub Pages',
};

/** Per-service settings for one game. Leave a service out if the game does not use it. */
export interface GameServices {
  /**
   * Supabase project ref, e.g. "dnnlmunlmmhiqpgkjbvr" (from the project URL).
   * `publishableKey` is the project's public key ("sb_publishable_..." or the legacy anon key). It is
   * already public in the game's own web page, and lets the database check run without any secret.
   * `tokenEnv` names the env var holding the access token, for projects in another Supabase account.
   * `healthUrl` is the game's own health route (e.g. "https://api.example.com/health"). It must run a
   * real database query and answer 200 {"ok":true,"db":"ok"} or 503. Until it exists (404), the
   * checks above are used.
   */
  supabase?: { projectRef?: string; name?: string; publishableKey?: string; tokenEnv?: string; healthUrl?: string };
  /** Resend sending domain, e.g. "mail.example.com". Omit domain to only check that the key works. */
  resend?: { domain?: string };
  /**
   * Render service. `url` is its public address (e.g. "https://my-api.onrender.com/healthz"), pinged
   * without a key. `serviceId` ("srv-...") plus RENDER_API_KEY adds suspended / deploy state.
   */
  render?: {
    serviceId?: string;
    url?: string;
    tokenEnv?: string;
    /**
     * true: this server is meant to stay awake (a keep-alive pings it). The check pings `url` and
     * times the answer; a slow first answer means it was asleep, which shows as 注意.
     * false/unset: the server may sleep on the free plan. The check never pings it (a ping would wake
     * it and use free hours); it only asks the Render API whether it is suspended or its deploy failed.
     */
    keepAwake?: boolean;
  };
  /** Vercel project name or id, and optional production URL for a ping fallback. */
  vercel?: { project: string; url?: string; tokenEnv?: string };
  /** GitHub repo "owner/name" and optional workflow file / branch filter. */
  githubActions?: { repo: string; workflow?: string; branch?: string };
  /** GitHub repo "owner/name" and optional Pages URL for a ping fallback. */
  githubPages?: { repo: string; url?: string };
}

export type GameKind = 'game' | 'web';

/**
 * One line of the "keep it running" audit: what keeps this game awake (or why it never sleeps),
 * and how well that works. Written by hand from the providers' dashboards and workflow run
 * history; see UPTIME_AUDITED in src/data/games.ts for the date.
 */
export interface UptimeNote {
  /** Short name, e.g. "Render 保活排程". */
  label: string;
  /** ok = keeps it running, warn = gap that can cause downtime, down = will cause downtime. */
  level: 'ok' | 'warn' | 'down';
  detail: string;
}

export interface Game {
  id: string;
  name: string;
  /** Short line shown under the name. */
  tagline?: string;
  kind: GameKind;
  /** Key colour: the crystal in the 3D hero, the card art and the emblem. */
  color: string;
  /** One character drawn on the game's emblem, e.g. "霧". */
  glyph: string;
  /** Genre words shown on the card, e.g. ["3D", "冒險"]. */
  tags?: string[];
  /**
   * Cover image (screenshot or illustration) under public/, e.g. "covers/misty-forest.webp".
   * Without it the drawn scene in src/art/covers.tsx is used.
   */
  cover?: string;
  /** Where people play it or open it. Shown as the "enter" button. */
  playUrl?: string;
  repo?: string;
  services: GameServices;
  /** false until Yiso confirms the service mapping. */
  confirmed: boolean;
  /** What keeps it running (keep-alive schedules, free-plan limits). */
  uptime?: UptimeNote[];
}

export type StatusLevel = 'ok' | 'warn' | 'down' | 'unknown' | 'unused';

export interface ServiceStatus {
  level: StatusLevel;
  /** One short human-readable line. */
  detail: string;
  /** How the result was obtained. */
  source?: 'api' | 'ping' | 'none';
  /** Env var(s) that would enable a full check, when level is unknown or ping-only. */
  needs?: string[];
  /** True when the service is paused or suspended (not just failing). */
  paused?: boolean;
  /** Link to the service's own page for this project. */
  link?: string;
}

/** The three checks that decide a game's light. */
export type CoreCheck = 'playable' | 'db' | 'render';
export const CORE_CHECKS: CoreCheck[] = ['playable', 'db', 'render'];
export const CORE_LABELS: Record<CoreCheck, string> = {
  playable: '遊戲可玩',
  db: '資料庫連線',
  render: 'Render 服務',
};

export interface StatusReport {
  generatedAt: string;
  /** Sample data for the design preview only, never written by the real check. */
  demo?: boolean;
  games: Record<string, Record<ServiceKey, ServiceStatus>>;
  /** Is the game playable: its playUrl must answer HTTP 200 with a page (no key needed). */
  sites?: Record<string, ServiceStatus>;
  /** Each provider's public status page: is the platform itself having an outage? */
  platforms?: Record<ServiceKey, ServiceStatus>;
}

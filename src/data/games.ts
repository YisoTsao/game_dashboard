import type { Game, UptimeNote } from '../types';

/**
 * The game list. Edit this file to add a game or change which services it uses.
 *
 * - Leave a service out of `services` if the game does not use it (it shows as "not used").
 * - `playUrl` is the "enter" link shown on the card, the hero and the detail drawer.
 * - The light is green only when the three core checks pass: the game is playable (playUrl
 *   answers 200), the database answers (supabase), and Render is up (render). A game that does
 *   not use Supabase or Render is judged on the checks it has.
 * - Supabase `publishableKey` is the public key the game's own page already ships; it lets the
 *   database check run without a secret. Render `url` is the service's public address.
 * - A core check with nothing to test with shows as "unknown" (grey) and the drawer says what to fill in.
 * - `tokenEnv` lets one project use a different API key, e.g. a Supabase project that lives
 *   in another account.
 * - `color` and `glyph` are the game's key colour and emblem character; `tags` are the genre words on its card.
 * - Cover art is drawn per game in src/art/covers.tsx; set `cover` to use a screenshot from public/ instead.
 * - `uptime` is the hand-written "keep it running" audit shown in the drawer (see UPTIME_AUDITED).
 *
 * Only web projects are listed (Unity builds such as Starbind Witch are left out, per Yiso on 2026-12-15).
 *
 * Mapping confirmed by Yiso on 2026-11-19. Games marked `confirmed: false` were added on
 * 2026-12-15 from the Vercel team's project list and still need Yiso's confirmation.
 */

/** When the `uptime` notes below were last checked against Render, Supabase, Vercel and GitHub Actions. */
export const UPTIME_AUDITED = '2026-12-15';

/** Shared notes: both Render services are on the Free plan in the same workspace. */
const RENDER_SCHEDULE: UptimeNote = {
  label: 'Render 保活排程',
  level: 'warn',
  detail:
    '排程寫每 10 分鐘，但 GitHub 實際上一天只跑 2–3 次（12/6–12/15 紀錄）。Render Free 閒置 15 分鐘就休眠，所以伺服器大多時間在睡，第一位玩家要等約 1 分鐘。',
};
const RENDER_HOURS: UptimeNote = {
  label: 'Render 免費時數',
  level: 'warn',
  detail:
    'Free 方案每個 workspace 每月共 750 小時。迷霧之森和象棋對戰兩台伺服器若都 24 小時醒著約需 1,490 小時，會在月中用完，之後兩台都會被暫停到下個月。',
};
const STATIC_HOST = (host: string): UptimeNote => ({
  label: `${host} 靜態網站`,
  level: 'ok',
  detail: `只用 ${host} 提供網頁，不會因為閒置而休眠。`,
});

export const GAMES: Game[] = [
  {
    id: 'misty-forest',
    name: '迷霧之森',
    tagline: 'Misty Forest · 星光旅人',
    kind: 'game',
    color: '#5FD39A',
    glyph: '霧',
    tags: ['3D', '冒險', '開放世界'],
    playUrl: 'https://mistwood.yisoapp.com/',
    repo: 'YisoTsao/misty-forest',
    services: {
      supabase: {
        projectRef: 'dnnlmunlmmhiqpgkjbvr',
        name: 'mistwood',
        healthUrl: 'https://mistwood-server.yisoapp.com/health',
        publishableKey: 'sb_publishable_iDyxbRYaPdxnLe5dnqwGaw_fVzcFLlk',
      },
      resend: {}, // TODO: set `domain` to the sending domain to check its verification
      // The one server kept awake (Yiso, 2026-12-15: only 迷霧之森 stays on, free plan).
      render: { serviceId: 'srv-db8ec2m89jmc73d6mjc0', url: 'https://mistwood-server.yisoapp.com/', keepAwake: true },
      vercel: { project: 'mistwood', url: 'https://mistwood.yisoapp.com/' },
      githubActions: { repo: 'YisoTsao/misty-forest' },
    },
    confirmed: true,
    uptime: [
      RENDER_SCHEDULE,
      RENDER_HOURS,
      {
        label: 'Supabase 保活排程',
        level: 'ok',
        detail: '每天查一筆資料，最近 7 天都成功；另有每天重新啟用排程的 job，避免 GitHub 60 天後停用。',
      },
    ],
  },
  {
    id: 'sky-cube-island',
    name: '天空方塊島',
    tagline: 'Sky Cube Island',
    kind: 'game',
    color: '#5AB8F0',
    glyph: '方',
    tags: ['3D', '方塊'],
    playUrl: 'https://yisotsao.github.io/sky-cube-island/',
    repo: 'YisoTsao/sky-cube-island',
    services: {
      githubActions: { repo: 'YisoTsao/sky-cube-island' },
      githubPages: { repo: 'YisoTsao/sky-cube-island', url: 'https://yisotsao.github.io/sky-cube-island/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('GitHub Pages')],
  },
  {
    id: 'xiangqi-arena',
    name: '象棋對戰',
    tagline: '象棋 · 暗棋 · 大老二 · 麻將',
    kind: 'game',
    color: '#F2706B',
    glyph: '棋',
    tags: ['棋牌', '多人對戰'],
    // Moved to the yisoapp.com domain on 2026-12-15 (Vercel project xiangqi-good).
    // The old web-rose-sigma-54.vercel.app address still works but is no longer the main one.
    playUrl: 'https://twilight.yisoapp.com/',
    repo: 'YisoTsao/xiangqi-arena',
    services: {
      // No healthUrl: the game server only has /healthz, which does not query the database,
      // so the check goes straight to the Supabase REST probe.
      supabase: {
        projectRef: 'njbbyyuzqzzllvronqgn',
        name: 'xiangqi-arena',
        publishableKey: 'sb_publishable__d16FrMDRlU8wIbI1IB77w_LZYvT_b2',
      },
      // Render service "xiangqi-arena-game-server", at Render's default address (no custom domain yet).
      // Allowed to sleep, so the check never pings it; it reads the Render API instead.
      render: { serviceId: 'srv-dbfmj4u7bikc73e4neeg', url: 'https://xiangqi-arena-game-server.onrender.com/healthz' },
      vercel: { project: 'xiangqi-good', url: 'https://twilight.yisoapp.com/' },
      githubActions: { repo: 'YisoTsao/xiangqi-arena' },
    },
    confirmed: true,
    uptime: [
      RENDER_SCHEDULE,
      RENDER_HOURS,
      {
        label: 'Supabase 保活排程',
        level: 'ok',
        detail: '12/7–12/13 每天都失敗（專案當時被暫停）。12/15 恢復專案並修好排程後已成功，之後每天一次。',
      },
    ],
  },
  {
    id: 'driftfizz',
    name: 'Driftfizz',
    tagline: '原名 Pixel Motor Mayhem · 賽車',
    kind: 'game',
    color: '#FF9F43',
    glyph: '車',
    tags: ['賽車', '街機'],
    playUrl: 'https://pixel-motor-mayhem.vercel.app/',
    repo: 'YisoTsao/pixel-motor-mayhem',
    services: {
      vercel: { project: 'pixel-motor-mayhem', url: 'https://pixel-motor-mayhem.vercel.app/' },
    },
    confirmed: false,
    uptime: [STATIC_HOST('Vercel')],
  },
  {
    id: 'meow-express',
    name: '轉轉物流局',
    tagline: 'Meow Express · 消除解謎',
    kind: 'game',
    color: '#E58BD8',
    glyph: '貓',
    tags: ['消除', '解謎', '休閒'],
    playUrl: 'https://parcelpopexpress.vercel.app/',
    repo: 'YisoTsao/parcel_pop_express',
    services: {
      vercel: { project: 'parcel_pop_express', url: 'https://parcelpopexpress.vercel.app/' },
    },
    confirmed: false,
    uptime: [STATIC_HOST('Vercel')],
  },
  {
    id: 'blossom-jam',
    name: '花語果醬小舖',
    tagline: 'Blossom & Jam · 種花、做果醬、讀懂客人心情',
    kind: 'game',
    color: '#F6B8C1',
    glyph: '花',
    tags: ['經營', '療癒', '休閒'],
    // Runs entirely in the browser (Phaser, progress in localStorage): no server or database.
    playUrl: 'https://blossom-jam.vercel.app/',
    repo: 'YisoTsao/blossom-jam',
    services: {
      vercel: { project: 'blossom-jam', url: 'https://blossom-jam.vercel.app/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('Vercel')],
  },
  {
    id: 'calorie-count',
    name: '卡洛里計算',
    tagline: 'Calo Circle',
    kind: 'web',
    color: '#F5C84C',
    glyph: '卡',
    tags: ['健康', '工具'],
    playUrl: 'https://calo-circle.yisoapp.com/',
    repo: 'YisoTsao/calorie-count',
    services: {
      // "Calo circle" is in a different Supabase account from the other two projects.
      // Its token is the SUPABASE_ACCESS_TOKEN_CALO secret.
      supabase: {
        projectRef: 'arjvdmkxnoxebqclsxpw',
        name: 'Calo circle',
        healthUrl: 'https://calo-circle.yisoapp.com/api/health',
        publishableKey: 'sb_publishable_PVglhlHAKN2iHHYAq8PtaA_l2BAwynf',
        tokenEnv: 'SUPABASE_ACCESS_TOKEN_CALO',
      },
      vercel: { project: 'calorie-count', url: 'https://calo-circle.yisoapp.com/' },
      githubActions: { repo: 'YisoTsao/calorie-count' },
    },
    confirmed: true,
    uptime: [
      STATIC_HOST('Vercel'),
      {
        label: 'Supabase 保活排程',
        level: 'ok',
        detail: '每天查一筆資料，11/23 起每天都成功。沒有自動重新啟用排程的 job，repo 60 天沒有 commit 時 GitHub 會停用它。',
      },
    ],
  },
  {
    id: 'infinity-web',
    name: '無限網頁',
    tagline: 'Infinity Web',
    kind: 'web',
    color: '#B38BFF',
    glyph: '∞',
    tags: ['宇宙', '互動'],
    playUrl: 'https://infinity-web-source.yisoapp.com/cosmos/',
    repo: 'YisoTsao/infinity-web-source',
    services: {
      githubActions: { repo: 'YisoTsao/infinity-web-source' },
      githubPages: {
        repo: 'YisoTsao/infinity-web-source',
        url: 'https://infinity-web-source.yisoapp.com/cosmos/',
      },
    },
    confirmed: true,
    uptime: [STATIC_HOST('GitHub Pages')],
  },
  {
    id: 'tokyo-trip',
    name: '東京富山行程',
    tagline: 'Tokyo · Toyama 2026/11/26–12/02',
    kind: 'web',
    color: '#FF8FB8',
    glyph: '旅',
    tags: ['旅遊', '行程'],
    playUrl: 'https://yisotsao.github.io/tokyo-trip/',
    repo: 'YisoTsao/tokyo-trip',
    services: {
      vercel: { project: 'tokyo-trip', url: 'https://tokyo-trip-eosin.vercel.app' },
      githubActions: { repo: 'YisoTsao/tokyo-trip' },
      githubPages: { repo: 'YisoTsao/tokyo-trip', url: 'https://yisotsao.github.io/tokyo-trip/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('GitHub Pages')],
  },
  {
    id: 'asset-generator',
    name: 'Asset Generator',
    tagline: '3D 資產生產器 · 地圖編輯器原型',
    kind: 'web',
    color: '#0E9F7A',
    glyph: '模',
    tags: ['3D', '工具', '編輯器'],
    playUrl: 'https://yisotsao.github.io/asset-generator/editor/prototype.html',
    repo: 'YisoTsao/asset-generator',
    services: {
      githubPages: {
        repo: 'YisoTsao/asset-generator',
        url: 'https://yisotsao.github.io/asset-generator/editor/prototype.html',
      },
    },
    confirmed: true,
    uptime: [STATIC_HOST('GitHub Pages')],
  },
  {
    id: 'afterburst',
    name: '劈哩啪年',
    tagline: 'Pili Pa Nian · 一個小女孩，對上一萬隻年獸',
    kind: 'game',
    color: '#E5352F',
    glyph: '年',
    tags: ['動作', '割草', '年節'],
    // Replaced 爆後追光 (AFTERBURST) on 2026-12-24 in the same repo, so the id, repo and URL keep the old name.
    // Static files with no build step, served by GitHub Pages from the branch (no Actions workflow).
    playUrl: 'https://yisotsao.github.io/afterburst/',
    repo: 'YisoTsao/afterburst',
    services: {
      githubPages: { repo: 'YisoTsao/afterburst', url: 'https://yisotsao.github.io/afterburst/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('GitHub Pages')],
  },
  {
    id: 'gearvale',
    name: '齒輪谷',
    tagline: 'Gearvale · 整座小鎮就是一條生產線',
    kind: 'game',
    color: '#8FD468',
    glyph: '齒',
    tags: ['自動化', '建造', '小鎮'],
    // Replaced 天空方舟計畫 (Pocket Factory) on 2026-12-26.
    // Runs entirely in the browser (local save only): no server or database.
    playUrl: 'https://gearvale.vercel.app/',
    repo: 'YisoTsao/gearvale',
    services: {
      vercel: { project: 'gearvale', url: 'https://gearvale.vercel.app/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('Vercel')],
  },
  {
    id: 'neko-raid',
    name: '貓咪搜打撤',
    tagline: 'Neko Raid · 衝進魚市場，搜東西，跳進紙箱撤離',
    kind: 'game',
    color: '#F59A3C',
    glyph: '撤',
    tags: ['3D', '射擊', '搜打撤'],
    // Static files with no build step; everything runs in the browser (local save only).
    playUrl: 'https://neko-raid.vercel.app/',
    repo: 'YisoTsao/neko-raid',
    services: {
      vercel: { project: 'neko-raid', url: 'https://neko-raid.vercel.app/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('Vercel')],
  },
  {
    id: 'critter-burst',
    name: '爆燈擂台',
    tagline: 'Critter Burst · 五隻動物、五種元素的格鬥遊戲',
    kind: 'game',
    color: '#FF3F86',
    glyph: '擂',
    tags: ['格鬥', '動作', '連線對戰'],
    playUrl: 'https://critter-burst.vercel.app/',
    repo: 'YisoTsao/critter-burst',
    services: {
      // Render only relays online matches; single-player and same-keyboard play work without it.
      // Allowed to sleep, so the check never pings it; it reads the Render API instead.
      render: { serviceId: 'srv-dcpmepnlk1mc73afk730', url: 'https://critter-burst-server.onrender.com/healthz' },
      vercel: { project: 'critter-burst', url: 'https://critter-burst.vercel.app/' },
    },
    confirmed: true,
    uptime: [
      STATIC_HOST('Vercel'),
      {
        label: 'Render 連線伺服器',
        level: 'ok',
        detail: '只有連線對戰會用到，Free 方案閒置 15 分鐘會休眠，第一位開房間的人要等它醒來。其他玩法不受影響。',
      },
    ],
  },
  {
    id: 'piston-petal',
    name: '拳花繚亂',
    tagline: 'Brawl in Bloom · 精緻版格鬥遊戲，蒸汽鐵拳對上漫天花瓣',
    kind: 'game',
    color: '#E8792B',
    glyph: '拳',
    tags: ['格鬥', '動作', '精緻角色'],
    // A separate game from 爆燈擂台 that shares its repo: it lives in the piston-petal/ folder and has its
    // own Vercel project. Named by Yiso on 2026-12-30; it was called Piston Petal before, so the id, folder
    // and URL keep the old name.
    // Runs entirely in the browser (local save only): no server or database.
    playUrl: 'https://piston-petal.vercel.app/',
    repo: 'YisoTsao/critter-burst',
    // Composed from the game's own character and background art, to show the detailed fighters.
    cover: 'covers/piston-petal.webp',
    services: {
      vercel: { project: 'piston-petal', url: 'https://piston-petal.vercel.app/' },
    },
    confirmed: true,
    uptime: [STATIC_HOST('Vercel')],
  },
];

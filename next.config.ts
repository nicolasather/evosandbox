import type { NextConfig } from 'next';
import { readFileSync } from 'node:fs';
import { withSentryConfig } from '@sentry/nextjs/config';

/** Quiz Studio media lives in a PRIVATE Supabase Storage bucket and is read through short-lived signed URLs on the project's own origin, and uploaded straight to it.
 *  Without these origins the browser blocks every uploaded image, video and audio clip, and the YouTube/Vimeo embeds. Only the exact project origin is added. */
function supabaseOrigin(): string {
  try { const u = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(); return u ? new URL(u).origin : ''; } catch { return ''; }
}
const SB = supabaseOrigin();
/** Version of the packed game data (tools/play-data/build.ts writes it before the build). */
function playVersion(): string {
  try { return readFileSync('public/play-data/version.txt', 'utf8').trim(); } catch { return ''; }
}
/** Swarm Survival talks to its own persistent worker over WebSocket: allow exactly that origin (http→ws, https→wss) and nothing else. */
function swarmOrigins(): string {
  const raw = process.env.NEXT_PUBLIC_SWARM_URL; if (!raw) return '';
  try { const u = new URL(raw); const host = u.host; return u.protocol === 'https:' || u.protocol === 'wss:' ? `https://${host} wss://${host}` : `http://${host} ws://${host}`; } catch { return ''; }
}
const SW = swarmOrigins();
/** The online race's referee (supabase/functions/online). Reached through /api/online on this site, so the browser talks to nobody else. */
const ONLINE_URL = process.env.ONLINE_URL || 'https://ywsojuskzhmahunyguuv.supabase.co/functions/v1/online';
const CSP = [
  "default-src 'self'",
  // React's development build needs eval for its error overlay; a real build never gets it
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval' https://va.vercel-scripts.com" : ''} https://www.googletagmanager.com https://sentry.io https://*.sentry.io`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: https://sentry.io https://www.google-analytics.com https://www.googletagmanager.com https://upload.wikimedia.org https://thumb.wikimedia.org ${SB}`.trim(),
  `media-src 'self' ${SB}`.trim(),
  "frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com",
  "font-src 'self' data:",
  `connect-src 'self' https://commons.wikimedia.org ${SB} ${SW} https://sentry.io https://*.sentry.io https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The deploy environment, recorded at build time so the browser bundle can tell a production
  // deploy from a preview (lib/dev/env.ts). A production deploy always refuses developer tools.
  // NEXT_PUBLIC_ENABLE_DEV_TOOLS is always defined (empty when unset) so the bundler inlines it as a
  // constant and drops the developer console from any build that does not enable it.
  env: {
    NEXT_PUBLIC_DEPLOY_ENV: process.env.VERCEL_ENV ?? '',
    NEXT_PUBLIC_ENABLE_DEV_TOOLS: process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS ?? '',
    NEXT_PUBLIC_PLAY_VERSION: playVersion(),
  },
  // In the browser the game data comes from public/play-data (lib/play), not from the data files inside the program.
  turbopack: {
    resolveAlias: {
      '@/lib/processing/source': { browser: './lib/processing/source.browser.ts' },
      '@/lib/expansion/source': { browser: './lib/expansion/source.browser.ts' },
      '@/lib/play/baseArt': { browser: './lib/play/baseArt.browser.ts' },
    },
  },
  poweredByHeader: false,
  compress: true,
  generateEtags: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  experimental: {
    // the whole game is loaded to build the server pages: one worker keeps the build inside 8 GB. The odd spelling of
    // --max_old-space-size in the build script is on purpose: Next drops the usual spelling for its workers.
    cpus: 1,
    // the compiler alone took 7.4 GB with source maps and 5.8 GB without them; the build machine has 8 GB and stopped it (2 January 2027)
    turbopackSourceMaps: false, turbopackInputSourceMaps: false,
    optimizePackageImports: ['framer-motion']
  },
  // the packed data is served as plain files: the server functions never read it, so it is not copied into them
  outputFileTracingExcludes: { '/*': ['public/play-data/**/*', 'public/galaxy/**/*'] },
  async rewrites() {
    return [{ source: '/api/online', destination: ONLINE_URL }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // a new version of the data has a new address, so a copy the browser holds never goes stale
      // the star lists: a changed list goes into a folder with the next number
      { source: '/galaxy/:version/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/play-data/:version/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: !process.env.CI,
  widenClientFileUpload: true,
});

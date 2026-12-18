import type { NextConfig } from 'next';

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://plausible.io",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://plausible.io",
  'frame-src https://challenges.cloudflare.com https://haniahammoud.youcanbook.me',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** The editing panel (/admin) talks to GitHub from the browser and previews images. */
const adminCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://unpkg.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https://*.githubusercontent.com https://github.com",
  "font-src 'self' data: https://cdn.jsdelivr.net https://unpkg.com",
  "connect-src 'self' blob: data: https://api.github.com https://*.githubusercontent.com https://github.com https://www.githubstatus.com https://unpkg.com https://cdn.jsdelivr.net",
  "worker-src 'self' blob:",
  "frame-src 'self' blob:",
  "manifest-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
].join('; ');

const common = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/((?!admin).*)', headers: [{ key: 'Content-Security-Policy', value: csp }, ...common] },
      { source: '/admin/:path*', headers: [{ key: 'Content-Security-Policy', value: adminCsp }, { key: 'X-Robots-Tag', value: 'noindex' }, ...common] },
      { source: '/admin', headers: [{ key: 'Content-Security-Policy', value: adminCsp }, { key: 'X-Robots-Tag', value: 'noindex' }, ...common] },
    ];
  },
  async redirects() {
    return [
      { source: '/studio', destination: '/admin', permanent: false },
    ];
  },
  async rewrites() {
    return [{ source: '/admin', destination: '/admin/index.html' }, { source: '/admin/survey', destination: '/admin/survey/index.html' }];
  },
};
export default nextConfig;

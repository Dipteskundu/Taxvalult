import type { NextConfig } from 'next';

/**
 * The client reaches the API only through the REST API under /api/v1 (DEP-02).
 * In development the /api/* path is rewritten to the backend so the browser
 * sees one origin and the refresh cookie stays first-party (DEP-05).
 * Set API_PROXY_TARGET to point at the backend (default http://localhost:4000).
 */
const apiProxyTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${apiProxyTarget}/api/:path*`,
      },
      {
        source: '/health',
        destination: `${apiProxyTarget}/health`,
      },
    ];
  },
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  },
};

export default nextConfig;

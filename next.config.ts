import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the Dockerfile runs the self-contained server from .next/standalone
  output: 'standalone',
  // the page carries a password reset token in its query (SEC-043)
  headers: async () => [
    {
      source: '/reset-password',
      headers: [
        { key: 'Referrer-Policy', value: 'no-referrer', },
        { key: 'Cache-Control', value: 'no-store', },
        { key: 'X-Robots-Tag', value: 'noindex', },
      ],
    },
  ],
};

export default nextConfig;

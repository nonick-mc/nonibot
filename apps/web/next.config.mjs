import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedEnv: true,
    // レベルデータのインポート
    serverActions: { bodySizeLimit: '5mb' },
  },
  images: {
    remotePatterns: [new URL('https://cdn.nonick.net/**')],
  },
  typedRoutes: true,
  redirects: async () => [
    {
      source: '/docs/advanced/self-host',
      destination: '/docs/reference/self-host',
      permanent: true,
    },
  ],
};

const withMDX = createMDX({});

export default withMDX(nextConfig);

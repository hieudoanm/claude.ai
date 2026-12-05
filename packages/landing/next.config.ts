import type { NextConfig } from 'next';

const NODE_ENV = process.env.NODE_ENV ?? 'development';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },

  output: 'export',
  trailingSlash: true,
  // GitHub Pages project site lives under /companion.claude.ai/
  basePath: NODE_ENV === 'production' ? '/companion.claude.ai' : '',
  assetPrefix: NODE_ENV === 'production' ? '/companion.claude.ai' : '',
  images: { unoptimized: true },
};

export default nextConfig;

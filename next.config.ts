import type { NextConfig } from 'next';

/** Old section pages now live on the single CV page. */
const MOVED: Record<string, string> = {
  '/minimalist': '/cv',
  '/about': '/cv#about',
  '/experience': '/cv#experience',
  '/projects': '/cv#projects',
  '/skills': '/cv#skills',
  '/contact': '/cv#contact',
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return Object.entries(MOVED).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;

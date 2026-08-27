import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Páginas são estáticas: ótimo para SEO, LCP e para servir na CDN da Vercel.
  experimental: {
    optimizePackageImports: [],
  },
};

export default nextConfig;

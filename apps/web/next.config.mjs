/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@surakshasetu/shared'],
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
};

export default nextConfig;

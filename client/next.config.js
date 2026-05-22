/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Disable Next.js image optimization for Docker (uses external optimization)
  images: {
    unoptimized: process.env.NODE_ENV === 'production',
  },
}

module.exports = nextConfig

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // reactCompiler: true,
  async rewrites() {
    return [
      {
        source: '/api/n8n/:path*', // Frontend memanggil ini
        destination: 'http://localhost:5678/webhook/:path*', // Next.js meneruskan ke sini
      },
    ]
  },
};

export default nextConfig;

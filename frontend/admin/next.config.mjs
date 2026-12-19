/** @type {import('next').NextConfig} */

// Production builds of the admin app always use the DigitalOcean backend, whatever the
// hosting project's environment settings say (the backend choice is parked; see audit P1-14).
// To move the admin app to another backend later, change ADMIN_BACKEND here.
const ADMIN_BACKEND = 'https://torbit-job-kdpdj.ondigitalocean.app';
if (process.env.NODE_ENV === 'production') {
  process.env.NEXT_PUBLIC_BACKEND_URL = ADMIN_BACKEND;
  process.env.NEXT_PUBLIC_API_URL = `${ADMIN_BACKEND}/api`;
}

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    domains: ["images.unsplash.com", "via.placeholder.com", "localhost", "127.0.0.1", "pub-eb6c1f57d56548118a8cce2abc2983f2.r2.dev"],
  },
  experimental: {
    optimizePackageImports: ['@mui/icons-material', '@mui/material', 'lucide-react'],
  },
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin/dashboard',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      }
    ];
  }
};

export default nextConfig;


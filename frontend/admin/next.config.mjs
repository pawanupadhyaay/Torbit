/** @type {import('next').NextConfig} */

// The separate admin app is retired (audit P3-01): admins use the console inside the main
// site. Every address here forwards there, so old bookmarks and push-notification links keep
// working. Redirects are temporary (307) so this can be undone easily.
const MAIN_SITE = 'https://jobs.torbbitrealty.com';

const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [
      // The old admin login page
      { source: '/', destination: `${MAIN_SITE}/login`, permanent: false },
      // Everything else (dashboard, deep links)
      { source: '/:path((?!sw\\.js$|manifest\\.json$|favicon|icon|logo).*)', destination: `${MAIN_SITE}/admin/dashboard`, permanent: false },
    ];
  },
};

export default nextConfig;

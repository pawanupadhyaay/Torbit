import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://jobs.torbbitrealty.com').replace(/\/$/, '');

  return {
    rules: [
      // AI assistants and AI search crawlers are welcome on public pages (same rules as everyone).
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'],
        allow: '/',
        disallow: ['/admin', '/admin/*', '/api/*', '/seeker/dashboard/*', '/recruiter/dashboard/*'],
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/admin/*',
          '/api/*',
          '/seeker/dashboard/*',
          '/recruiter/dashboard/*',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

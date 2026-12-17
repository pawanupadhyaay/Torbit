import { MetadataRoute } from 'next';
import {
  SITE_URL, getLiveJobs, getCategories, jobPath, companyName, companyPath, cityOf, cityPath, categoryPath,
} from '@/lib/seo';

export const revalidate = 3600;

/**
 * Only indexable pages: main pages, live job pages, and category / company / city
 * pages that have open jobs. No query-string URLs, no login page.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [jobs, categories] = await Promise.all([getLiveJobs(), getCategories()]);
  const latest = (list: { updatedAt: string }[]) =>
    list.reduce((max, j) => {
      const d = new Date(j.updatedAt);
      return !isNaN(d.getTime()) && d > max ? d : max;
    }, new Date(0));
  const newestJob = jobs.length ? latest(jobs) : now;

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: newestJob, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/jobs`, lastModified: newestJob, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/companies`, lastModified: newestJob, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/categories`, lastModified: newestJob, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/register`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/seeker`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/recruiter`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const jobPages: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: `${SITE_URL}${jobPath(job)}`,
    lastModified: new Date(job.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const group = (keyOf: (j: (typeof jobs)[number]) => string) => {
    const map = new Map<string, typeof jobs>();
    jobs.forEach((j) => {
      const k = keyOf(j);
      if (k) map.set(k, [...(map.get(k) || []), j]);
    });
    return map;
  };

  const byDepartment = group((j) => j.department);
  const categoryPages: MetadataRoute.Sitemap = categories
    .filter((c) => byDepartment.has(c.name))
    .map((c) => ({
      url: `${SITE_URL}${categoryPath(c.slug)}`,
      lastModified: latest(byDepartment.get(c.name)!),
      changeFrequency: 'daily',
      priority: 0.7,
    }));

  const companyPages: MetadataRoute.Sitemap = Array.from(group((j) => companyName(j)).entries()).map(([name, list]) => ({
    url: `${SITE_URL}${companyPath(name)}`,
    lastModified: latest(list),
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  const cityPages: MetadataRoute.Sitemap = Array.from(group((j) => cityOf(j.location)).entries()).map(([city, list]) => ({
    url: `${SITE_URL}${cityPath(city)}`,
    lastModified: latest(list),
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  // Different spellings (e.g. "Noida" / "noida") map to one URL: keep each URL once.
  const seen = new Set<string>();
  return [...staticPages, ...jobPages, ...categoryPages, ...companyPages, ...cityPages].filter((e) => {
    if (seen.has(e.url)) return false;
    seen.add(e.url);
    return true;
  });
}

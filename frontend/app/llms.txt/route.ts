/**
 * /llms.txt – a plain-text guide to the site for AI assistants and crawlers
 * (see llmstxt.org). Lists what Torbit Jobs is, the key pages and the live jobs.
 */
import {
  SITE_URL, getLiveJobs, getCategories, jobPath, companyName, cityOf, cityPath, categoryPath, salaryText, experienceText,
} from '@/lib/seo';

export const revalidate = 3600;

export async function GET() {
  const [jobs, categories] = await Promise.all([getLiveJobs(), getCategories()]);
  const withJobs = new Set(jobs.map((j) => j.department));
  const cities = Array.from(new Set(jobs.map((j) => cityOf(j.location)).filter(Boolean)));

  const lines = [
    '# Torbit Jobs',
    '',
    '> Torbit Jobs (by Torbit Realty) is a job portal dedicated to the real estate industry in India. Job seekers apply to roles at verified developers, builders and real estate consultancies; employers are verified with their GSTIN and GST certificate before they can post jobs.',
    '',
    'Key facts:',
    '- Jobs are organised into 32 real estate categories (sales and business development, pre-sales, marketing, CRM, leasing, property and facility management, projects and construction, architecture, legal, finance and more).',
    '- Job seekers create an account, upload a resume (PDF, DOC or DOCX, up to 2 MB) and apply in one click; application status is shown as Applied, Under Review, Shortlisted, Selected or Rejected.',
    '- Employer verification usually takes 24–48 hours.',
    '',
    '## Main pages',
    `- [All jobs](${SITE_URL}/jobs): search and filter open roles`,
    `- [Job categories](${SITE_URL}/categories)`,
    `- [Companies hiring](${SITE_URL}/companies)`,
    `- [For job seekers](${SITE_URL}/seeker)`,
    `- [For employers](${SITE_URL}/recruiter)`,
    '',
    `## Open jobs (${jobs.length})`,
    ...jobs.map((j) => `- [${j.title} – ${companyName(j)}, ${cityOf(j.location) || j.location || 'India'}](${SITE_URL}${jobPath(j)}): ${j.department}; ${experienceText(j)}; ${salaryText(j)}`),
    '',
    '## Categories with open jobs',
    ...categories.filter((c) => withJobs.has(c.name)).map((c) => `- [${c.name} jobs](${SITE_URL}${categoryPath(c.slug)})`),
    '',
    '## Cities with open jobs',
    ...cities.map((c) => `- [Real estate jobs in ${c}](${SITE_URL}${cityPath(c)})`),
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}

/**
 * Shared helpers for the server-rendered, indexable pages:
 * job pages (/jobs/[slug]), category, company and city pages, and the sitemap.
 * Pure functions plus server-side fetches; safe to import from server components.
 */
import { formatSalaryRange } from './constants';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://jobs.torbbitrealty.com').replace(/\/$/, '');
export const SITE_NAME = 'Torbit Jobs';
/** Default 1200x630 link-preview image (public/og-image.png). */
export const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: 'Torbit Jobs – Real estate jobs in India' };

// Same backend resolution as next.config.mjs (rewrites) and the sitemap.
const BACKEND_URL = (
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://torbit-job-kdpdj.ondigitalocean.app' : 'http://127.0.0.1:5000')
).replace(/\/$/, '');

export interface PublicCompany {
  id: string;
  companyName: string;
  industry?: string | null;
  logoUrl?: string | null;
  hqLocation?: string | null;
  status?: string | null;
}

export interface PublicJob {
  id: string;
  title: string;
  department: string;
  customDepartment?: string | null;
  jobType?: string | null;
  workMode?: string | null;
  location?: string | null;
  expMin?: number | null;
  expMax?: number | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  hideSalary?: boolean | null;
  description?: string | null;
  skills?: string | null;
  deadline?: string | null;
  openings?: number | null;
  status?: string | null;
  createdAt: string;
  updatedAt: string;
  company?: PublicCompany | null;
}

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  jobCount?: number;
}

/* ------------------------------------------------------------------ slugs */

export function slugify(text?: string | null): string {
  return String(text || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

/** "Gulshan One29, Sector 129, Noida" -> "Noida" */
export function cityOf(location?: string | null): string {
  const parts = String(location || '').split(',').map((p) => p.trim()).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : '';
}

export function jobPath(job: Pick<PublicJob, 'id' | 'title' | 'location'>): string {
  const words = slugify(`${job.title || 'job'} ${cityOf(job.location)}`) || 'job';
  return `/jobs/${words}-${job.id}`;
}

/** The job ID is the last dash-separated part of the slug (IDs contain no dashes). */
export function jobIdFromSlug(slug: string): string | null {
  const id = String(slug || '').split('-').pop() || '';
  return /^[a-z0-9]{10,40}$/i.test(id) ? id : null;
}

export const companyName = (job: PublicJob) => job.company?.companyName || 'Verified Real Estate Employer';
export const companyPath = (name: string) => `/companies/${slugify(name)}`;
export const categoryPath = (slug: string) => `/categories/${slug}`;
export const cityPath = (city: string) => `/jobs/in/${slugify(city)}`;
export const departmentOf = (job: PublicJob) =>
  job.department === 'Others' && job.customDepartment ? job.customDepartment : job.department;

/* ------------------------------------------------------------------ data */

async function getJson<T>(path: string, revalidate = 300): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** A job is live (indexable, open to applications) only if it is ACTIVE at an APPROVED company. */
export const isLiveJob = (job: PublicJob) =>
  job.status === 'ACTIVE' && (!job.company?.status || job.company.status === 'APPROVED');

export async function getLiveJobs(): Promise<PublicJob[]> {
  const data = await getJson<{ jobs?: PublicJob[] }>('/api/jobs');
  return (data?.jobs || []).filter(isLiveJob);
}

export async function getJob(id: string): Promise<PublicJob | null> {
  const data = await getJson<{ job?: PublicJob }>(`/api/jobs/${encodeURIComponent(id)}`);
  return data?.job || null;
}

export async function getCategories(): Promise<PublicCategory[]> {
  const data = await getJson<{ categories?: PublicCategory[] }>('/api/categories', 3600);
  return data?.categories || [];
}

/* ------------------------------------------------------------------ display */

export function skillsOf(job: PublicJob): string[] {
  const raw = job.skills;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((s) => String(s).trim()).filter(Boolean);
  } catch {
    /* comma-separated text */
  }
  return String(raw).split(',').map((s) => s.trim()).filter(Boolean);
}

export function experienceText(job: PublicJob): string {
  const min = Number(job.expMin ?? 0);
  const max = Number(job.expMax ?? 0);
  if (!min && !max) return 'Freshers welcome';
  if (!min) return `Up to ${max} yrs`;
  if (!max || max <= min) return `${min}+ yrs`;
  return `${min}–${max} yrs`;
}

export const salaryText = (job: PublicJob) => formatSalaryRange(job.salaryMin, job.salaryMax, !!job.hideSalary);

export function postedText(iso: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Plain-text summary for meta descriptions (max ~155 chars). */
export function summarize(text?: string | null, max = 155): string {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length)}…`;
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/* ------------------------------------------------------------------ structured data */

/** Serialises JSON-LD safely for a <script> tag (no "</script>" break-out). */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

const EMPLOYMENT_TYPES: Record<string, string> = {
  'full-time': 'FULL_TIME', 'full time': 'FULL_TIME', fulltime: 'FULL_TIME',
  'part-time': 'PART_TIME', 'part time': 'PART_TIME',
  contract: 'CONTRACTOR', contractual: 'CONTRACTOR', freelance: 'CONTRACTOR',
  internship: 'INTERN', intern: 'INTERN',
  temporary: 'TEMPORARY',
};

/** LPA values (e.g. 6) and full rupee values (e.g. 600000) both become annual rupees. */
const annualRupees = (v?: number | null) => {
  const n = Number(v);
  if (!n || n <= 0) return null;
  return n >= 100000 ? n : Math.round(n * 100000);
};

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** schema.org JobPosting for Google for Jobs. Only facts stored on the job are included. */
export function jobPostingSchema(job: PublicJob) {
  const url = absoluteUrl(jobPath(job));
  const city = cityOf(job.location);
  const remote = /remote|work from home|wfh/i.test(`${job.workMode} ${job.location}`);
  const logo = job.company?.logoUrl && /^https?:\/\//i.test(job.company.logoUrl) ? job.company.logoUrl : undefined;
  const minPay = annualRupees(job.salaryMin);
  const maxPay = annualRupees(job.salaryMax) || minPay;
  const expMonths = Number(job.expMin || 0) * 12;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: escapeHtml(job.description || job.title).replace(/\r?\n/g, '<br>'),
    identifier: { '@type': 'PropertyValue', name: companyName(job), value: job.id },
    datePosted: job.createdAt,
    hiringOrganization: { '@type': 'Organization', name: companyName(job), ...(logo ? { logo } : {}) },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(job.location ? { streetAddress: job.location } : {}),
        ...(city ? { addressLocality: city } : {}),
        addressCountry: 'IN',
      },
    },
    industry: 'Real Estate',
    occupationalCategory: departmentOf(job),
    url,
  };
  const type = EMPLOYMENT_TYPES[String(job.jobType || '').toLowerCase().trim()];
  if (type) schema.employmentType = type;
  if (job.deadline) schema.validThrough = job.deadline;
  if (remote) {
    schema.jobLocationType = 'TELECOMMUTE';
    schema.applicantLocationRequirements = { '@type': 'Country', name: 'India' };
  }
  if (!job.hideSalary && minPay) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'INR',
      value: { '@type': 'QuantitativeValue', minValue: minPay, maxValue: maxPay, unitText: 'YEAR' },
    };
  }
  if (expMonths > 0) {
    schema.experienceRequirements = { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: expMonths };
  }
  const skills = skillsOf(job);
  if (skills.length) schema.skills = skills.join(', ');
  if (job.openings && job.openings > 1) schema.totalJobOpenings = job.openings;
  return schema;
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function itemListSchema(jobs: PublicJob[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: jobs.map((j, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(jobPath(j)), name: j.title })),
  };
}

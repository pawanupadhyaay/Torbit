/**
 * Indexable job page: /jobs/<title-city>-<jobId>
 * Server-rendered so search engines and AI crawlers see the full job.
 * "Apply" hands over to the existing flow at /jobs?jobId=<id> (job modal + apply form).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Header from '@/common/Header';
import Footer from '@/common/Footer';
import { JsonLd, PageHero, JobList, LinkChips } from '@/common/seo/SeoBlocks';
import {
  getJob, getLiveJobs, getCategories, jobIdFromSlug, jobPath, isLiveJob, companyName, companyPath,
  cityOf, cityPath, categoryPath, departmentOf, salaryText, experienceText, postedText, skillsOf,
  summarize, jobPostingSchema, breadcrumbSchema, SITE_NAME, OG_IMAGE,
} from '@/lib/seo';

export const revalidate = 300;

type Props = { params: { slug: string } };

async function load(slug: string) {
  const id = jobIdFromSlug(slug);
  if (!id) return null;
  return getJob(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await load(params.slug);
  if (!job) return { title: 'Job not found', robots: { index: false, follow: true } };
  const city = cityOf(job.location);
  const title = `${job.title} at ${companyName(job)}${city ? ` in ${city}` : ''}`;
  const description = summarize(
    `${job.title} job at ${companyName(job)}${city ? `, ${city}` : ''}. ${experienceText(job)}, ${salaryText(job)}. ${job.description || ''}`
  );
  const path = jobPath(job);
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: isLiveJob(job) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { type: 'website', title, description, url: path, siteName: SITE_NAME, locale: 'en_IN', images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
  };
}

export default async function JobPage({ params }: Props) {
  const job = await load(params.slug);
  if (!job) notFound();

  // Old or edited titles: send visitors and crawlers to the current URL.
  const path = jobPath(job);
  if (`/jobs/${params.slug}` !== path) permanentRedirect(path);

  const live = isLiveJob(job);
  const city = cityOf(job.location);
  const dept = departmentOf(job);
  const [allJobs, categories] = await Promise.all([getLiveJobs(), getCategories()]);
  const category = categories.find((c) => c.name === job.department);
  const related = allJobs.filter((j) => j.id !== job.id && j.department === job.department).slice(0, 5);
  const skills = skillsOf(job);

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Jobs', path: '/jobs' },
    ...(category ? [{ name: category.name, path: categoryPath(category.slug) }] : []),
    { name: job.title },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <PageHero crumbs={crumbs} title={job.title}>
          <p className="mt-2 text-sm sm:text-base text-slate-300">
            <Link href={companyPath(companyName(job))} className="text-white font-semibold hover:underline">{companyName(job)}</Link>
            {city && (
              <>
                {' · '}
                <Link href={cityPath(city)} className="hover:underline">{job.location}</Link>
              </>
            )}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs sm:text-sm">
            {[dept, job.jobType, job.workMode, experienceText(job), salaryText(job),
              job.openings && job.openings > 1 ? `${job.openings} openings` : null,
              `Posted ${postedText(job.createdAt)}`]
              .filter(Boolean)
              .map((t) => <li key={String(t)} className="px-2.5 py-1 rounded-md bg-white/10 text-slate-100">{t}</li>)}
          </ul>
          <div className="mt-6">
            {live ? (
              <Link
                href={`/jobs?jobId=${job.id}`}
                className="inline-block bg-[#b2c359] hover:bg-[#9eb047] text-[#080809] font-bold text-sm px-6 py-3 rounded-xl transition"
              >
                Apply for this job →
              </Link>
            ) : (
              <p className="inline-block bg-red-500/15 text-red-100 text-sm px-4 py-3 rounded-xl">
                This job is no longer accepting applications.{' '}
                <Link href="/jobs" className="underline font-semibold">Browse open jobs</Link>
              </p>
            )}
          </div>
        </PageHero>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Job description</h2>
            <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
              {job.description || 'The employer has not added a detailed description yet.'}
            </div>

            {skills.length > 0 && (
              <>
                <h2 className="text-lg font-bold text-slate-900 mt-7 mb-3">Skills</h2>
                <ul className="flex flex-wrap gap-2">
                  {skills.map((s) => <li key={s} className="text-sm px-3 py-1 rounded-full bg-slate-100 text-slate-700">{s}</li>)}
                </ul>
              </>
            )}

            <h2 className="text-lg font-bold text-slate-900 mt-7 mb-3">Job details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
              {[
                ['Company', companyName(job)],
                ['Location', job.location],
                ['Department', dept],
                ['Employment type', job.jobType],
                ['Work mode', job.workMode],
                ['Experience', experienceText(job)],
                ['Salary', salaryText(job)],
                ['Industry', job.company?.industry || 'Real Estate'],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex gap-2"><dt className="text-slate-500 w-36 shrink-0">{k}</dt><dd className="text-slate-800">{v}</dd></div>
              ))}
            </dl>

            {live && (
              <div className="mt-8">
                <Link href={`/jobs?jobId=${job.id}`} className="inline-block bg-[#0c1424] hover:bg-[#1b2740] text-white font-bold text-sm px-6 py-3 rounded-xl transition">
                  Apply for this job →
                </Link>
              </div>
            )}
          </article>

          {related.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold text-slate-900 mb-3">More {dept} jobs</h2>
              <JobList jobs={related} emptyText="" />
            </section>
          )}

          <LinkChips
            title="Explore"
            links={[
              ...(category ? [{ name: `${category.name} jobs`, path: categoryPath(category.slug) }] : []),
              ...(city ? [{ name: `Jobs in ${city}`, path: cityPath(city) }] : []),
              { name: `${companyName(job)} jobs`, path: companyPath(companyName(job)) },
              { name: 'All jobs', path: '/jobs' },
            ]}
          />
        </div>
      </main>
      <Footer />

      {live && <JsonLd data={jobPostingSchema(job)} />}
      <JsonLd data={breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Jobs', path: '/jobs' },
        ...(category ? [{ name: category.name, path: categoryPath(category.slug) }] : []),
        { name: job.title, path },
      ])} />
    </div>
  );
}


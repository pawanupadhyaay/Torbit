/**
 * Server-rendered building blocks for the indexable pages
 * (job, category, company and city pages). No client-side JavaScript needed.
 */
import Link from 'next/link';
import {
  PublicJob, jobPath, companyName, companyPath, cityOf, cityPath, salaryText,
  experienceText, postedText, departmentOf, jsonLd,
} from '@/lib/seo';

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export function Breadcrumbs({ items }: { items: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-slate-400 mb-4">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {it.path ? (
              <Link href={it.path} className="hover:text-white transition">{it.name}</Link>
            ) : (
              <span className="text-slate-200" aria-current="page">{it.name}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">›</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({ crumbs, title, subtitle, children }: {
  crumbs: { name: string; path?: string }[];
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-[#0c1424] text-white py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-3xl">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function JobCard({ job }: { job: PublicJob }) {
  const city = cityOf(job.location);
  return (
    <li className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 hover:border-[#b2c359] hover:shadow-sm transition">
      <h3 className="text-base sm:text-lg font-bold text-slate-900">
        <Link href={jobPath(job)} className="hover:underline">{job.title}</Link>
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        <Link href={companyPath(companyName(job))} className="hover:underline">{companyName(job)}</Link>
        {city && (
          <>
            {' · '}
            <Link href={cityPath(city)} className="hover:underline">{city}</Link>
          </>
        )}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2 text-xs">
        <li className="px-2 py-1 rounded-md bg-slate-100 text-slate-700">{departmentOf(job)}</li>
        {job.jobType && <li className="px-2 py-1 rounded-md bg-slate-100 text-slate-700">{job.jobType}</li>}
        {job.workMode && <li className="px-2 py-1 rounded-md bg-slate-100 text-slate-700">{job.workMode}</li>}
        <li className="px-2 py-1 rounded-md bg-slate-100 text-slate-700">{experienceText(job)}</li>
        <li className="px-2 py-1 rounded-md bg-[#f3f7dc] text-[#4d5a12] font-semibold">{salaryText(job)}</li>
      </ul>
      <p className="mt-3 text-xs text-slate-400">Posted {postedText(job.createdAt)}</p>
    </li>
  );
}

export function JobList({ jobs, emptyText }: { jobs: PublicJob[]; emptyText: string }) {
  if (!jobs.length) {
    return <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">{emptyText}</p>;
  }
  return <ul className="grid gap-3">{jobs.map((j) => <JobCard key={j.id} job={j} />)}</ul>;
}

export function LinkChips({ title, links }: { title: string; links: { name: string; path: string; count?: number }[] }) {
  if (!links.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500 mb-3">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.path}>
            <Link href={l.path} className="inline-block text-sm px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#b2c359] text-slate-700">
              {l.name}{typeof l.count === 'number' ? ` (${l.count})` : ''}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

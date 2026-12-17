/** Indexable city page: /jobs/in/<city>, e.g. /jobs/in/gurugram (cities with open jobs). */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/common/Header';
import Footer from '@/common/Footer';
import { JsonLd, PageHero, JobList, LinkChips } from '@/common/seo/SeoBlocks';
import { getLiveJobs, getCategories, cityOf, cityPath, categoryPath, slugify, breadcrumbSchema, itemListSchema, SITE_NAME, OG_IMAGE } from '@/lib/seo';

export const revalidate = 300;
type Props = { params: { city: string } };

async function load(citySlug: string) {
  const [jobs, categories] = await Promise.all([getLiveJobs(), getCategories()]);
  const matches = jobs.filter((j) => slugify(cityOf(j.location)) === citySlug);
  if (!matches.length) return null;
  return { jobs, categories, matches, city: cityOf(matches[0].location) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params.city);
  if (!data) return { title: 'No jobs found', robots: { index: false, follow: true } };
  const { city, matches } = data;
  const title = `Real Estate Jobs in ${city}`;
  const description = `${matches.length} open real estate job${matches.length === 1 ? '' : 's'} in ${city}: sales, marketing, construction and more at verified developers. Apply on ${SITE_NAME}.`;
  return {
    title,
    description,
    alternates: { canonical: cityPath(city) },
    openGraph: { type: 'website', title, description, url: cityPath(city), siteName: SITE_NAME, locale: 'en_IN', images: [OG_IMAGE] },
  };
}

export default async function CityPage({ params }: Props) {
  const data = await load(params.city);
  if (!data) notFound();
  const { jobs, categories, matches, city } = data;
  const deptCounts = new Map<string, number>();
  matches.forEach((j) => deptCounts.set(j.department, (deptCounts.get(j.department) || 0) + 1));
  const cityCategories = categories.filter((c) => deptCounts.get(c.name)).map((c) => ({ name: c.name, path: categoryPath(c.slug), count: deptCounts.get(c.name) }));
  const otherCities = Array.from(new Set(jobs.map((j) => cityOf(j.location)).filter((c) => c && c !== city)))
    .map((c) => ({ name: `Jobs in ${c}`, path: cityPath(c) }));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          crumbs={[{ name: 'Home', path: '/' }, { name: 'Jobs', path: '/jobs' }, { name: city }]}
          title={`Real Estate Jobs in ${city}`}
          subtitle={`${matches.length} open ${matches.length === 1 ? 'role' : 'roles'} in ${city} at verified real estate developers and builders.`}
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <JobList jobs={matches} emptyText="" />
          <p className="mt-6 text-sm">
            <Link href={`/jobs?location=${encodeURIComponent(city)}`} className="font-semibold text-[#4d5a12] hover:underline">
              Search and filter jobs in {city} →
            </Link>
          </p>
          <LinkChips title={`Categories hiring in ${city}`} links={cityCategories} />
          <LinkChips title="Other cities" links={otherCities} />
        </div>
      </main>
      <Footer />
      <JsonLd data={itemListSchema(matches)} />
      <JsonLd data={breadcrumbSchema([
        { name: 'Home', path: '/' }, { name: 'Jobs', path: '/jobs' }, { name: city, path: cityPath(city) },
      ])} />
    </div>
  );
}

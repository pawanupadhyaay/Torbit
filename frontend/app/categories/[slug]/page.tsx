/** Indexable category page: /categories/<slug>, e.g. /categories/sales-business-development */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/common/Header';
import Footer from '@/common/Footer';
import { JsonLd, PageHero, JobList, LinkChips } from '@/common/seo/SeoBlocks';
import { getCategories, getLiveJobs, categoryPath, cityOf, cityPath, breadcrumbSchema, itemListSchema, SITE_NAME, OG_IMAGE } from '@/lib/seo';

export const revalidate = 300;
type Props = { params: { slug: string } };

async function load(slug: string) {
  const [categories, jobs] = await Promise.all([getCategories(), getLiveJobs()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  return { category, categories, jobs, matches: jobs.filter((j) => j.department === category.name) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params.slug);
  if (!data) return { title: 'Category not found', robots: { index: false, follow: true } };
  const { category, matches } = data;
  const title = `${category.name} Jobs in Real Estate`;
  const description = matches.length
    ? `Browse ${matches.length} open ${category.name} job${matches.length === 1 ? '' : 's'} at verified real estate developers and builders across India. Apply in one click on ${SITE_NAME}.`
    : `${category.name} jobs in real estate at verified developers and builders across India on ${SITE_NAME}.`;
  return {
    title,
    description,
    alternates: { canonical: categoryPath(category.slug) },
    // Empty category pages stay reachable but are kept out of search results.
    robots: matches.length ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { type: 'website', title, description, url: categoryPath(category.slug), siteName: SITE_NAME, locale: 'en_IN', images: [OG_IMAGE] },
  };
}

export default async function CategoryPage({ params }: Props) {
  const data = await load(params.slug);
  if (!data) notFound();
  const { category, categories, jobs, matches } = data;

  const counts = new Map<string, number>();
  jobs.forEach((j) => counts.set(j.department, (counts.get(j.department) || 0) + 1));
  const otherCategories = categories
    .filter((c) => c.slug !== category.slug && counts.get(c.name))
    .map((c) => ({ name: c.name, path: categoryPath(c.slug), count: counts.get(c.name) }));
  const cities = Array.from(new Set(matches.map((j) => cityOf(j.location)).filter(Boolean)));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          crumbs={[{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }, { name: category.name }]}
          title={`${category.name} Jobs`}
          subtitle={`${matches.length} open ${matches.length === 1 ? 'role' : 'roles'} in ${category.name} at verified real estate developers, builders and consultancies.`}
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <JobList jobs={matches} emptyText={`There are no open ${category.name} jobs right now. New roles are added regularly.`} />
          <p className="mt-6 text-sm">
            <Link href={`/jobs?category=${encodeURIComponent(category.name)}`} className="font-semibold text-[#4d5a12] hover:underline">
              Search and filter {category.name} jobs →
            </Link>
          </p>
          <LinkChips title={`${category.name} jobs by city`} links={cities.map((c) => ({ name: `Jobs in ${c}`, path: cityPath(c) }))} />
          <LinkChips title="Other categories with open jobs" links={otherCategories} />
        </div>
      </main>
      <Footer />
      {matches.length > 0 && <JsonLd data={itemListSchema(matches)} />}
      <JsonLd data={breadcrumbSchema([
        { name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }, { name: category.name, path: categoryPath(category.slug) },
      ])} />
    </div>
  );
}

/** Indexable company page: /companies/<company-name-slug> (companies with open jobs). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/common/Header';
import Footer from '@/common/Footer';
import { JsonLd, PageHero, JobList, LinkChips } from '@/common/seo/SeoBlocks';
import { getLiveJobs, companyName, companyPath, cityOf, cityPath, slugify, breadcrumbSchema, itemListSchema, SITE_NAME, OG_IMAGE } from '@/lib/seo';

export const revalidate = 300;
type Props = { params: { slug: string } };

async function load(slug: string) {
  const jobs = await getLiveJobs();
  const matches = jobs.filter((j) => slugify(companyName(j)) === slug);
  if (!matches.length) return null;
  return { jobs, matches, company: matches[0].company, name: companyName(matches[0]) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params.slug);
  if (!data) return { title: 'Company not found', robots: { index: false, follow: true } };
  const { name, matches, company } = data;
  const title = `${name} Jobs & Careers`;
  const description = `${matches.length} open job${matches.length === 1 ? '' : 's'} at ${name}${company?.industry ? ` (${company.industry})` : ''}. See roles, locations and salaries and apply on ${SITE_NAME}.`;
  return {
    title,
    description,
    alternates: { canonical: companyPath(name) },
    openGraph: { type: 'website', title, description, url: companyPath(name), siteName: SITE_NAME, locale: 'en_IN', images: [OG_IMAGE] },
  };
}

export default async function CompanyPage({ params }: Props) {
  const data = await load(params.slug);
  if (!data) notFound();
  const { jobs, matches, company, name } = data;
  const cities = Array.from(new Set(matches.map((j) => cityOf(j.location)).filter(Boolean)));
  const otherCompanies = Array.from(new Map(
    jobs.filter((j) => companyName(j) !== name).map((j) => [companyName(j), { name: companyName(j), path: companyPath(companyName(j)) }])
  ).values());

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <PageHero
          crumbs={[{ name: 'Home', path: '/' }, { name: 'Companies', path: '/companies' }, { name }]}
          title={`Jobs at ${name}`}
          subtitle={[company?.industry, company?.hqLocation && company.hqLocation !== 'India' ? `HQ: ${company.hqLocation}` : null, 'Verified employer on Torbit']
            .filter(Boolean).join(' · ')}
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-lg font-bold text-slate-900 mb-3">{matches.length} open {matches.length === 1 ? 'role' : 'roles'}</h2>
          <JobList jobs={matches} emptyText="" />
          <LinkChips title={`${name} jobs by city`} links={cities.map((c) => ({ name: `Jobs in ${c}`, path: cityPath(c) }))} />
          <LinkChips title="Other companies hiring" links={otherCompanies} />
        </div>
      </main>
      <Footer />
      <JsonLd data={itemListSchema(matches)} />
      <JsonLd data={breadcrumbSchema([
        { name: 'Home', path: '/' }, { name: 'Companies', path: '/companies' }, { name, path: companyPath(name) },
      ])} />
    </div>
  );
}

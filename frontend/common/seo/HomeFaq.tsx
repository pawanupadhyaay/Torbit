/**
 * Home page FAQ: server-rendered so search engines and AI assistants can read and quote it.
 * Answers describe how the platform actually works; keep them in sync with the product.
 */
import Link from 'next/link';
import { JsonLd } from '@/common/seo/SeoBlocks';
import { getLiveJobs, cityOf, cityPath } from '@/lib/seo';

export default async function HomeFaq() {
  const jobs = await getLiveJobs();
  const cities = Array.from(new Set(jobs.map((j) => cityOf(j.location)).filter(Boolean))).slice(0, 8);

  const faqs: { q: string; a: string; links?: { name: string; path: string }[] }[] = [
    {
      q: 'How do I apply for a real estate job on Torbit Jobs?',
      a: 'Create a job seeker account, upload your resume (PDF, DOC or DOCX, up to 2 MB) and apply to any open job in one click. Some employers add a few screening questions to the application.',
    },
    {
      q: 'What kinds of real estate jobs are listed?',
      a: 'Jobs are organised into 32 real estate categories, including sales and business development, pre-sales, marketing and digital marketing, CRM, leasing, property and facility management, projects and construction, architecture, legal, and finance and accounts.',
      links: [{ name: 'Browse all categories', path: '/categories' }],
    },
    {
      q: 'Are the employers on Torbit verified?',
      a: 'Yes. Every company registers with its GSTIN and GST certificate, and the Torbit team reviews it before the company can post jobs. Verification usually takes 24–48 hours.',
    },
    {
      q: 'How can I track my application?',
      a: 'Your job seeker dashboard shows the status of every application: Applied, Under Review, Shortlisted, Selected or Rejected. You also get an email when the employer updates your status.',
    },
    {
      q: 'Can I get alerts for new jobs?',
      a: 'Yes. Create a job alert for a role, location and category from your dashboard, or subscribe with your email address, and Torbit emails you when matching jobs are posted.',
    },
    {
      q: 'How can my company hire on Torbit?',
      a: 'Register as an employer with your company details, GSTIN and GST certificate. Once your company is verified you receive your login details by email and can post jobs and review applicants from the recruiter dashboard.',
      links: [{ name: 'For employers', path: '/recruiter' }],
    },
    ...(cities.length
      ? [{
          q: 'Which cities have open real estate jobs right now?',
          a: `Open roles are currently listed in ${cities.join(', ')}. New jobs are added regularly.`,
          links: cities.map((c) => ({ name: `Jobs in ${c}`, path: cityPath(c) })),
        }]
      : []),
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <section aria-labelledby="home-faq-title" className="bg-white border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <h2 id="home-faq-title" className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-6">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-semibold text-slate-900">
                <h3>{f.q}</h3>
                <span aria-hidden="true" className="text-slate-400 transition group-open:rotate-45 text-xl leading-none">+</span>
              </summary>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              {f.links && f.links.length > 0 && (
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {f.links.map((l) => (
                    <Link key={l.path} href={l.path} className="font-semibold text-[#4d5a12] hover:underline">{l.name} →</Link>
                  ))}
                </p>
              )}
            </details>
          ))}
        </div>
      </div>
      <JsonLd data={schema} />
    </section>
  );
}

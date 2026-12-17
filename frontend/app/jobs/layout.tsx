import type { Metadata } from 'next';

export const metadata: Metadata = {
  // Pages under this section get "<page title> | Torbit Jobs".
  title: { default: 'Real Estate Jobs in India – Search & Apply', template: '%s | Torbit Jobs' },
  description: 'Search open real estate jobs across India by city, category and experience: sales, pre-sales, marketing, construction, leasing and more at verified developers.',
  alternates: { canonical: '/jobs' },
};

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  // Pages under this section get "<page title> | Torbit Jobs".
  title: { default: 'Real Estate Job Categories', template: '%s | Torbit Jobs' },
  description: 'Browse 32 real estate job categories: sales and business development, pre-sales, marketing, CRM, leasing, construction, architecture, legal, finance and more.',
  alternates: { canonical: '/categories' },
};

export default function CategoriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}

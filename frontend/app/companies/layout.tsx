import type { Metadata } from 'next';

export const metadata: Metadata = {
  // Pages under this section get "<page title> | Torbit Jobs".
  title: { default: 'Top Real Estate Companies Hiring', template: '%s | Torbit Jobs' },
  description: 'Verified real estate developers, builders and consultancies hiring on Torbit Jobs. See open roles at each company and apply in one click.',
  alternates: { canonical: '/companies' },
};

export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return children;
}

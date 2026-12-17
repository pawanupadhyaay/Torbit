import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Employers – Hire Real Estate Talent',
  description: 'Real estate developers and builders: post jobs across 32 categories, review applicants and hire faster on Torbit Jobs after quick GST verification.',
  alternates: { canonical: '/recruiter' },
};

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create a free account',
  description: 'Join Torbit Jobs free: job seekers apply to verified real estate roles in one click; developers and builders post jobs after quick GST verification.',
  alternates: { canonical: '/register' },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}

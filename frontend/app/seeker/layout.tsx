import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Job Seekers – Find Real Estate Jobs',
  description: 'Create your profile, upload your resume and apply to verified real estate jobs in one click. Track every application from your Torbit dashboard.',
  alternates: { canonical: '/seeker' },
};

export default function SeekerLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Job Seeker Dashboard | Torbit Jobs' },
  robots: { index: false, follow: false },
};

export default function SeekerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}

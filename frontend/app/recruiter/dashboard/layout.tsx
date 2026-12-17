import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Recruiter Dashboard | Torbit Jobs' },
  robots: { index: false, follow: false },
};

export default function RecruiterDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}

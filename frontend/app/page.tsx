/**
 * Home page. The interactive UI is the client component; the FAQ below it is
 * rendered on the server so search engines and AI assistants can read it.
 */
import HomePageClient from '@/common/HomePageClient';
import HomeFaq from '@/common/seo/HomeFaq';

export const revalidate = 300;

export default function HomePage() {
  return <HomePageClient faq={<HomeFaq />} />;
}

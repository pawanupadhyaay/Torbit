'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

// Tells Google Tag Manager and Meta Pixel about page changes inside the app (P1-17).
// Moving between pages in Next.js doesn't reload the page, so without this only the first
// page of each visit was counted. The first page is already counted by the scripts in layout.tsx.
export default function RouteAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Let the new page set its title first
    const timer = window.setTimeout(() => {
      const w = window as any;
      const query = searchParams?.toString();
      const pagePath = query ? `${pathname}?${query}` : pathname;
      try {
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push({
          event: 'virtual_page_view',
          page_path: pagePath,
          page_location: window.location.href,
          page_title: document.title,
        });
      } catch (e) {}
      try {
        if (typeof w.fbq === 'function') w.fbq('track', 'PageView');
      } catch (e) {}
    }, 50);
    return () => window.clearTimeout(timer);
  }, [pathname, searchParams]);

  return null;
}

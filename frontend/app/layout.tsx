import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { SITE_URL, SITE_NAME, jsonLd } from '@/lib/seo';
import { Suspense } from 'react';
import RouteAnalytics from '@/common/RouteAnalytics';

// Brand and site-search data for search engines (schema.org Organization + WebSite).
const siteSchema = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Torbit Realty',
    alternateName: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: ['https://torbbitrealty.com'],
    email: 'torbitinsights@gmail.com',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/jobs?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://jobs.torbbitrealty.com'),
  title: {
    default: 'Torbit Jobs | Premier Career & Job Portal',
    template: '%s | Torbit Jobs',
  },
  description: 'Real estate jobs in India: sales, marketing, construction, leasing and more at verified developers and builders. Search and apply in one click on Torbit Jobs.',
  applicationName: 'Torbit Jobs',
  alternates: {
    canonical: './',
  },
  openGraph: {
    type: 'website',
    siteName: 'Torbit Jobs',
    locale: 'en_IN',
    title: 'Torbit Jobs | Real Estate Jobs in India',
    description: 'Search real estate jobs at verified developers and builders across India and apply in one click.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Torbit Jobs – Real estate jobs in India' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Torbit Jobs | Real Estate Jobs in India',
    description: 'Search real estate jobs at verified developers and builders across India and apply in one click.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1.0,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Torbit Jobs" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        {/* Preload High-Priority LCP Hero Background for Mobile & Desktop */}
        <link
          rel="preload"
          as="image"
          href="/hero-bg-mobile.webp"
          type="image/webp"
          media="(max-width: 767px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/hero-bg.webp"
          type="image/webp"
          media="(min-width: 768px)"
          fetchPriority="high"
        />
        <link rel="preconnect" href="https://pub-eb6c1f57d56548118a8cce2abc2983f2.r2.dev" />
        {/* Google Tag Manager */}
        <Script
          id="gtm-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              // Tag Manager's start event: fires the "All Pages" / Page View trigger
              window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
              function gtag(){dataLayer.push(arguments);}
            `,
          }}
        />
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-N5KQR3DM"
        />
        {/* Google AdSense - lazyOnload loads after page is fully interactive to maximize mobile performance */}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5357796196782631"
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />
        {/* Meta Pixel Code */}
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '39323646033949670');
              fbq('track', 'PageView');
            `,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=39323646033949670&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var token = localStorage.getItem('token') || localStorage.getItem('adminToken');
                  var userStr = localStorage.getItem('user') || localStorage.getItem('adminUser');
                  if (token && userStr) {
                    document.documentElement.classList.add('user-is-authenticated');
                    var u = JSON.parse(userStr);
                    var role = (u.role || '').toUpperCase();
                    if (role === 'ADMIN' || localStorage.getItem('adminToken')) {
                      document.documentElement.setAttribute('data-auth-role', 'ADMIN');
                    } else if (role === 'RECRUITER' || role === 'COMPANY') {
                      document.documentElement.setAttribute('data-auth-role', 'RECRUITER');
                    } else {
                      document.documentElement.setAttribute('data-auth-role', 'JOB_SEEKER');
                    }
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Suspense fallback={null}>
          <RouteAnalytics />
        </Suspense>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }} />
      </body>
    </html>
  );
}
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Amiri, Cormorant_Garamond, IBM_Plex_Sans_Arabic, Inter } from 'next/font/google';
import '../globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Assistant from '@/components/Assistant';
import Cookie from '@/components/Cookie';
import Analytics from '@/components/Analytics';
import { BRAND, LANGS, SITE, dict, dir, isLang, t } from '@/lib/i18n';
import { NAV } from '@/lib/routes';
import settings from '@/content/settings.json';

const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--f-cormorant', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--f-inter', display: 'swap' });
const amiri = Amiri({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--f-amiri', display: 'swap' });
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600'], variable: '--f-plex-ar', display: 'swap' });

export const dynamicParams = false;
export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
  manifest: '/manifest.webmanifest',
  verification: { google: (settings as { googleVerification?: string }).googleVerification || undefined, other: (settings as { bingVerification?: string }).bingVerification ? { 'msvalidate.01': (settings as { bingVerification?: string }).bingVerification as string } : undefined },
};
export const viewport: Viewport = { themeColor: '#0f1b33', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const labels = Object.fromEntries(NAV.map((k) => [k, t(lang, 'ui.nav.' + k)]));
  const seo = dict(lang).seo ?? {};
  const AREAS_SERVED = ['Lebanon', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'Jordan'].map((name) => ({ '@type': 'Country', name }));
  const person = {
    '@type': 'Person', '@id': `${SITE}/#person`,
    name: 'Hania M. Hammoud', alternateName: ['Dr. Hania Hammoud', 'Hania Hammoud', 'هانية حمود', 'الدكتورة هانية حمود'], honorificPrefix: 'Dr.', honorificSuffix: 'LL.D.',
    url: `${SITE}/${lang}`, email: 'mailto:hh@haniahammoud.com', image: `${SITE}/brand/hammoud-logo-en-horizontal-dark.png`,
    description: seo.pages?.home?.d || undefined,
    sameAs: ['https://www.linkedin.com/in/haniahammoud', 'https://familybusiness.wordpress.com', 'https://hammoudsparkles.wordpress.com'],
    jobTitle: ['Lawyer', 'Family Business and Wealth Advisor', 'Certified Mediator', 'University Assistant Professor'],
    nationality: [{ '@type': 'Country', name: 'Lebanon' }, { '@type': 'Country', name: 'Canada' }],
    knowsAbout: seo.keywords,
    knowsLanguage: ['ar', 'en', 'fr'],
    memberOf: { '@type': 'Organization', name: 'Beirut Bar Association' },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'American University of Sharjah', url: 'https://www.aus.edu' },
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Université de Montréal' }, { '@type': 'CollegeOrUniversity', name: 'Lebanese University' }],
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'Doctor of Laws (LL.D.), Civil and Common Law', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Université de Montréal' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Certified Family Business Advisor (CFBA)', recognizedBy: { '@type': 'Organization', name: 'Family Firm Institute' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Certified Family Wealth Advisor (CFWA)', recognizedBy: { '@type': 'Organization', name: 'Family Firm Institute' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Certificate in Mediation', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Université Saint-Joseph de Beyrouth' } },
    ],
  };
  const practice = {
    '@type': 'ProfessionalService', '@id': `${SITE}/#practice`,
    name: `${BRAND.name(lang)} · ${BRAND.tagline(lang)}`, url: `${SITE}/${lang}`, email: 'mailto:hh@haniahammoud.com',
    image: `${SITE}/brand/hammoud-logo-en-horizontal-dark.png`, logo: `${SITE}/brand/hammoud-logo-en-horizontal-dark.png`,
    description: seo.pages?.services?.d || undefined,
    founder: { '@id': `${SITE}/#person` }, employee: { '@id': `${SITE}/#person` },
    areaServed: AREAS_SERVED, availableLanguage: ['Arabic', 'English', 'French'], knowsAbout: seo.keywords,
    hasOfferCatalog: { '@type': 'OfferCatalog', name: t(lang, 'services.title'), itemListElement: (t(lang, 'services.list') as { id: string; t: string; d: string }[]).map((v) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: v.t, description: v.d, url: `${SITE}/${lang}/services/${v.id.slice(4)}`, provider: { '@id': `${SITE}/#person` } } })) },
  };
  const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: BRAND.name(lang), inLanguage: lang, publisher: { '@id': `${SITE}/#person` } };
  const graph = { '@context': 'https://schema.org', '@graph': [person, practice, website] };
  return (
    <html lang={lang} dir={dir(lang)} className={`${cormorant.variable} ${inter.variable} ${amiri.variable} ${plex.variable}`}>
      <body>
        <Header lang={lang} labels={labels} skip={t(lang, 'ui.skip')} menu={lang === 'ar' ? 'القائمة' : 'Menu'} home={BRAND.name(lang)} langLabel={lang === 'ar' ? 'اللغة' : lang === 'fr' ? 'Langue' : 'Language'} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} />
        <Assistant lang={lang} />
        <Cookie c={t(lang, 'cookie')} />
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      </body>
    </html>
  );
}

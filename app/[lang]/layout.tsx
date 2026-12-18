import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Amiri, Cormorant_Garamond, IBM_Plex_Sans_Arabic, Inter } from 'next/font/google';
import '../globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Assistant from '@/components/Assistant';
import Cookie from '@/components/Cookie';
import Analytics from '@/components/Analytics';
import { BRAND, LANGS, SITE, dir, isLang, t } from '@/lib/i18n';
import { NAV } from '@/lib/routes';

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
};
export const viewport: Viewport = { themeColor: '#0f1b33', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const labels = Object.fromEntries(NAV.map((k) => [k, t(lang, 'ui.nav.' + k)]));
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', '@id': `${SITE}/#person`,
    name: 'Hania M. Hammoud', alternateName: 'هانية حمود', honorificPrefix: 'Dr.', honorificSuffix: 'LL.D.',
    url: `${SITE}/${lang}`, email: 'mailto:haniahammoud@aus.edu',
    sameAs: ['https://www.linkedin.com/in/haniahammoud'],
    jobTitle: lang === 'en' ? 'Lawyer, governance advisor, mediator and academic' : undefined,
    knowsLanguage: ['ar', 'en', 'fr'],
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Université de Montréal' }, { '@type': 'CollegeOrUniversity', name: 'Lebanese University' }],
    worksFor: [{ '@type': 'LegalService', name: 'Hammoud Law Firm', url: 'https://hammoudlawfirm.com' }],
  };
  return (
    <html lang={lang} dir={dir(lang)} className={`${cormorant.variable} ${inter.variable} ${amiri.variable} ${plex.variable}`}>
      <body>
        <Header lang={lang} labels={labels} skip={t(lang, 'ui.skip')} menu={lang === 'ar' ? 'القائمة' : 'Menu'} home={BRAND.name(lang)} langLabel={lang === 'ar' ? 'اللغة' : lang === 'fr' ? 'Langue' : 'Language'} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} />
        <Assistant lang={lang} />
        <Cookie c={t(lang, 'cookie')} />
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}

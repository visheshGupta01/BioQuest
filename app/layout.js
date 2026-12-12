import './globals.css';
import { DM_Sans, Manrope, Inter, Plus_Jakarta_Sans } from 'next/font/google';

const dmSans = DM_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-dm-sans' });
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const plusJakarta = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-plus-jakarta' });
import LogoIntro from '../components/layout/LogoIntro';
import WhatsAppFloat from '../components/layout/WhatsAppFloat';

const SITE_URL = 'https://bioquestpathlabs.com';
const SITE_NAME = 'BioQuest Pathlabs';
const SITE_DESCRIPTION = 'Explore diagnostic laboratory services, pathology testing and preventive health checkup packages from BioQuest Pathlabs. Contact our team for test availability and appointment enquiries.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'BioQuest Pathlabs | Diagnostic Laboratory & Health Checkups',
    template: '%s | BioQuest Pathlabs',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'BioQuest Pathlabs',
    'diagnostic laboratory',
    'pathology lab',
    'pathology tests',
    'blood tests',
    'health checkup packages',
    'diagnostic services',
    'laboratory testing',
  ],
  alternates: { canonical: '/' },
  category: 'health',
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [
      { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon_io/favicon.ico' },
    ],
    shortcut: '/favicon_io/favicon.ico',
    apple: '/favicon_io/apple-touch-icon.png',
  },
  manifest: '/favicon_io/site.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'BioQuest Pathlabs | Diagnostic Laboratory & Health Checkups',
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary',
    title: 'BioQuest Pathlabs | Diagnostic Laboratory & Health Checkups',
    description: SITE_DESCRIPTION,
  },
};

export const viewport = { themeColor: '#00346b' };

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MedicalOrganization',
  '@id': SITE_URL + '/#organization',
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  logo: SITE_URL + '/logo-transparent.png',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${dmSans.variable} ${manrope.variable} ${inter.variable} ${plusJakarta.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c') }}
        />
        <LogoIntro />
        {children}
        <WhatsAppFloat />
      </body>
    </html>
  );
}

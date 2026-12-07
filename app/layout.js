import './globals.css';
import LogoIntro from '../components/layout/LogoIntro';
import WhatsAppFloat from '../components/layout/WhatsAppFloat';

export const metadata = {
  applicationName: "BioQuest Diagnostics",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: "BioQuest Diagnostics | Test Today • Healthier Tomorrow",
  description: "Explore diagnostic laboratory services, preventive health packages and appointment enquiries with BioQuest Diagnostics.",
  icons: {
    icon: [
      { url: "/favicon_io/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon_io/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon_io/favicon.ico" },
    ],
    shortcut: "/favicon_io/favicon.ico",
    apple: "/favicon_io/apple-touch-icon.png",
  },
  manifest: "/favicon_io/site.webmanifest",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "BioQuest Diagnostics",
    title: "BioQuest Diagnostics | Test Today • Healthier Tomorrow",
    description: "Explore diagnostic laboratory services, preventive health packages and appointment enquiries with BioQuest Diagnostics.",
  },
};

export const viewport = { themeColor: "#00346b" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@700;800&family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <LogoIntro />
        {children}
        <WhatsAppFloat />
      </body>
    </html>
  );
}

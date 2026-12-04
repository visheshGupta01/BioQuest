import './globals.css';
import LogoIntro from '../components/layout/LogoIntro';
import WhatsAppFloat from '../components/layout/WhatsAppFloat';

export const metadata = {
  title: 'BioQuest Diagnostics | Test Today • Healthier Tomorrow',
};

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

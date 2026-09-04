import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { Analytics } from "@vercel/analytics/next"
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'PC Navigator - Technology Solutions & Creative Services', template: '%s | PC Navigator' },
  description: 'Professional technology solutions for businesses and individuals including web development, CCTV, networking, logo design and more.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'PC Navigator',
  },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: '/brand/pc-navigator-mark.svg',
    shortcut: '/brand/pc-navigator-mark.svg',
    apple: '/brand/pc-navigator-mark.svg',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-YMK7RYXQWP" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-YMK7RYXQWP');
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
        <Analytics />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  )
}

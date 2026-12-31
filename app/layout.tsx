
import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Manrope, Syne } from 'next/font/google'
import './globals.css'

const syne = Syne({ subsets: ['latin'], variable: '--font-syne', weight: ['400', '600', '700', '800'] })
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' })

export const metadata: Metadata = {
  metadataBase: new URL('https://dear-2027-zeta.vercel.app'),
  title: 'The 2027 Experience',
  description: 'Something is waiting on the other side of midnight. A little surprise is waiting for you. Open me!',
  generator: 'v0.app',

  openGraph: {
    type: 'website',
    url: '/',
    title: 'A Little Surprise Awaits You! ♡',
    description: 'Something special is waiting for you in 2027. Open me!',
    siteName: 'The 2027 Experience',
    images: [
      {
        url: '/images/whatsapp-preview.jpg',
        width: 1200,
        height: 630,
        alt: 'A little surprise awaits you. Open me!',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'A Little Surprise Awaits You! ♡',
    description: 'Something special is waiting for you in 2027. Open me!',
    images: ['/images/whatsapp-preview.jpg'],
  },

  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#06050b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${manrope.variable} bg-background`}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { SiteNav } from '@/components/site-nav'
import { getSession } from '@/lib/auth'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Bookify — Book your next appointment',
    template: '%s · Bookify',
  },
  description:
    'Browse open time slots, reserve the one that suits you, and manage your bookings in seconds.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#eef1f4',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { user, isAdmin } = await getSession()

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} bg-background`}
    >
      <body className="min-h-svh font-sans antialiased">
        <SiteNav email={user?.email ?? null} isAdmin={isAdmin} />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

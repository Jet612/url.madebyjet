import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, JetBrains_Mono } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'
import { PostHogProvider } from '../components/PostHogProvider'
import { clerkAppearance } from '../lib/clerkAppearance'

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'JetShort - URL Shortener',
  description: 'A modern URL shortener for creating short, shareable links or generating QR codes.',
  openGraph: {
    title: 'JetShort - URL Shortener',
    description: 'A modern URL shortener for creating short, shareable links or generating QR codes.',
    images: [
      {
        url: 'https://madebyjet.dev/favicon.png',
      },
    ],
  },
  icons: {
    icon: 'https://madebyjet.dev/favicon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#FFF6E5',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
        <body>
          <PostHogProvider>
            {children}
          </PostHogProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}

import type { Metadata } from 'next'
import { Space_Mono } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BLR STRAYS — a working field guide to free events in Bengaluru',
  description: 'Free and free-entry events around Bangalore, on a map.',
  manifest: '/manifest.json',
}

// ponytail: WhatsApp channel URL is a constant, not env — it changes never
// (not exported: Next.js rejects unknown exports from layout files at build time)
const WHATSAPP_CHANNEL = 'https://whatsapp.com/channel/REPLACE_ME'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={mono.className}>
        <header className="site-header">
          <Link href="/" className="wordmark">🐕 BLR STRAYS.</Link>
          <nav>
            <Link href="/about">ABOUT</Link>
            <Link href="/agents">FOR AI</Link>
            <a href={WHATSAPP_CHANNEL}>WHATSAPP</a>
            <Link href="/post" className="btn btn-accent">+ POST AN EVENT</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  )
}

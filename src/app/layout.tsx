import type { Metadata } from 'next'
import { Archivo_Black, Space_Mono } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'] })
const display = Archivo_Black({ weight: '400', subsets: ['latin'], variable: '--font-display' })

export const metadata: Metadata = {
  title: 'BLR STRAYS — a working field guide to free events in Bengaluru',
  description: 'Free and free-entry events around Bangalore, on a map.',
  manifest: '/manifest.json',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐕</text></svg>",
  },
}

// ponytail: WhatsApp channel URL is a constant, not env — it changes never
// (not exported: Next.js rejects unknown exports from layout files at build time)
const WHATSAPP_CHANNEL = 'https://whatsapp.com/channel/REPLACE_ME'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body className={mono.className}>
        <header className="site-header">
          <div className="masthead">
            <Link href="/" className="wordmark">🐕 BLR STRAYS.</Link>
            <span className="tagline">a working field guide to free events in Bengaluru</span>
          </div>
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

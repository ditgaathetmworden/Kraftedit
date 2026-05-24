import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const geistSans = Geist({ 
  subsets: ["latin"],
  variable: "--font-geist-sans"
})

const geistMono = Geist_Mono({ 
  subsets: ["latin"],
  variable: "--font-geist-mono"
})

export const metadata: Metadata = {
  title: 'Ainecraft | Premium Minecraft Skin Editor',
  description: 'Craft your identity. The friction-free, professional-grade Minecraft skin editor. Generate via AI in seconds, edit pixel-by-pixel, or remix any creation.',
  keywords: ['Minecraft', 'skin editor', 'AI skin generator', 'Bedrock', 'Java', '128x128', 'HD skins'],
  authors: [{ name: 'Ainecraft Lab' }],
  openGraph: {
    title: 'Ainecraft | Premium Minecraft Skin Editor',
    description: 'Generate via AI in seconds, edit pixel-by-pixel, or remix any creation.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#050505',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}

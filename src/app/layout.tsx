import { Providers } from "@/components/query-provider"
import { ThemeProvider } from "@/components/theme-provider"
import type { Metadata, Viewport } from 'next'
import { DM_Mono, DM_Sans } from 'next/font/google'
import React from "react"
import './globals.css'
import { TooltipProvider } from "@/components/ui/tooltip"


export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)',  color: '#0f1117' },
  ],
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-dm-mono',
  display: 'swap',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'Agrinas Intelligence | Enterprise Analytics',
  description: 'AI-powered analytics platform for agricultural business intelligence',
  applicationName: 'Agrinas Intelligence Platform',
  keywords: ['enterprise analytics', 'business intelligence', 'agricultural AI', 'palm oil analytics'],
  authors: [{ name: 'Agrinas Palma Nusantara' }],
  creator: 'Agrinas Palma Nusantara',
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    title: 'Agrinas Intelligence | Enterprise Analytics',
    description: 'AI-powered analytics for agricultural business intelligence',
    type: 'website', locale: 'id_ID', siteName: 'Agrinas Intelligence',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning className={`${dmSans.variable} ${dmMono.variable}`}>
      <body
        className="antialiased bg-background text-foreground"
        style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', ui-sans-serif, system-ui, sans-serif" }}
      >
        <Providers>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange={false}
            storageKey="agrinas-theme"
          >
           <TooltipProvider>
            {children}
            </TooltipProvider>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Lora } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta-sans',
  subsets: ['latin'],
})

const lora = Lora({
  variable: '--font-lora',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Transparansi Griya Chandra Resident',
  description:
    'Website publik transparansi keuangan dan kegiatan Griya Chandra Resident.',
  icons: {
    icon: '/logo-gcr.png',
    shortcut: '/logo-gcr.png',
    apple: '/logo-gcr.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-emerald-50/40 text-emerald-950">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}

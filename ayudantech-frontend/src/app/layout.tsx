import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
// Comentado para evitar errores si no está instalado:
// import { Analytics } from '@vercel/analytics/next' 
import './globals.css'
import { SolanaProvider } from '@/components/solana-provider'
import { Toaster } from '@/components/ui/toaster'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: 'Ayudantech - Plataforma de Servicios Profesionales',
  description: 'Conecta con profesionales verificados on-chain. Pagos protegidos por Smart Contract.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`light ${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
        style={{ colorScheme: 'light' }}
      >
        <SolanaProvider>
          {children}
          <Toaster />
        </SolanaProvider>
        {/* <Analytics /> */}
      </body>
    </html>
  )
}
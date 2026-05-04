import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin', 'latin-ext'] })

export const metadata: Metadata = {
  title: 'Triáda AI adaptace – Sebehodnocení analytika',
  description:
    'Zjisti, jak moc je tvoje práce datového analytika zranitelná vůči AI substituci. 12 otázek, okamžité výsledky.',
  openGraph: {
    title: 'Triáda AI adaptace – Sebehodnocení analytika',
    description: 'Zjisti svůj AI rizikový profil jako datový analytik.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className={inter.className}>{children}</body>
    </html>
  )
}

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ゼニス東京 パーソナルトレーニング抽選',
  description: 'パーソナルトレーニング抽選システム',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}

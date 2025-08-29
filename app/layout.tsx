import type React from "react"
import type { Metadata } from "next"
import { Space_Grotesk } from "next/font/google"
import "./globals.css"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
})

export const metadata: Metadata = {
  title: "STILL EARLY BTC - Bitcoin Dashboard",
  description: "Track Bitcoin prices, predictions, and DeFi opportunities",
  generator: "v0.app",
  icons: {
    icon: "/btclogo.png",
    shortcut: "/btclogo.png",
    apple: "/btclogo.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${spaceGrotesk.variable} antialiased`}>{children}</body>
    </html>
  )
}

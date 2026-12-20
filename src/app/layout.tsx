import type { Metadata } from "next"
import { Archivo, Inter, JetBrains_Mono } from "next/font/google"

import { AssistantWidget } from "@/components/assistant/AssistantWidget"
import { Providers } from "@/components/shared/Providers"

import "./globals.css"

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com — Give good things a second life",
    template: "%s | Bechedaw.com",
  },
  description:
    "Verified sellers, moderated listings and secure payments for buying and selling pre-owned goods in your community.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <Providers>
          {children}
          <AssistantWidget />
        </Providers>
      </body>
    </html>
  )
}

import type { Metadata } from "next"
import { Archivo, Inter, JetBrains_Mono } from "next/font/google"

import { AssistantLauncher } from "@/components/assistant/AssistantLauncher"
import { IntroLoader } from "@/components/shared/IntroLoader"
import { Providers } from "@/components/shared/Providers"

import "./globals.css"

const archivo = Archivo({
  subsets: ["latin"],
  // The width axis gives headlines their extra-wide cut (see display-wide).
  axes: ["wdth"],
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

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  applicationName: "Bechedaw.com",
  title: {
    default: "Bechedaw.com — Give good things a second life",
    template: "%s | Bechedaw.com",
  },
  description:
    "Verified sellers, moderated listings and secure payments for buying and selling pre-owned goods in your community.",
  keywords: [
    "Bechedaw",
    "second-hand marketplace",
    "buy and sell Bangladesh",
    "pre-owned goods",
    "verified sellers",
  ],
  openGraph: {
    type: "website",
    siteName: "Bechedaw.com",
    url: appUrl,
    title: "Bechedaw.com — Give good things a second life",
    description:
      "Verified sellers, moderated listings and secure payments for buying and selling pre-owned goods in your community.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bechedaw.com — Give good things a second life",
    description:
      "Verified sellers, moderated listings and secure payments for buying and selling pre-owned goods in your community.",
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${archivo.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(sessionStorage.getItem('bechedaw:intro-seen')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.intro='seen';sessionStorage.setItem('bechedaw:intro-seen','1')}}catch(e){}",
          }}
        />
      </head>
      <body>
        <Providers>
          <IntroLoader />
          {children}
          <AssistantLauncher />
        </Providers>
      </body>
    </html>
  )
}

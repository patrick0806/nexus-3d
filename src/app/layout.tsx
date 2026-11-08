import type { Metadata } from "next"

import "./globals.css"
import { siteUrl } from "@/lib/seo"
import { AppProviders } from "@/providers/providers"

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Peças impressas em 3D para RPG, decoração e setups | Geeknizado",
    template: "%s | Geeknizado",
  },
  description:
    "Peças impressas em 3D para mesas de RPG, decoração, coleções e setups gamer. Conheça a Geeknizado.",
  applicationName: "Geeknizado",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Geeknizado",
    title: "Peças impressas em 3D para RPG, decoração e setups | Geeknizado",
    description:
      "Peças impressas em 3D para mesas de RPG, decoração, coleções e setups gamer.",
    url: "/",
    images: [
      {
        url: "/geeknizado-og.svg",
        width: 1200,
        height: 630,
        alt: "Geeknizado — peças impressas em 3D",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Geeknizado | Peças impressas em 3D",
    description:
      "Peças impressas em 3D para mesas de RPG, decoração e setups gamer.",
    images: ["/geeknizado-og.svg"],
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  )
}

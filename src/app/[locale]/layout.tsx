import type { Metadata } from "next"
import { Be_Vietnam_Pro } from "next/font/google"
import { notFound } from "next/navigation"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { heroPreloadData } from "@/components/island/hero-art"
import { InlineScript } from "@/components/layout/inline-script"
import { SiteHeader } from "@/components/layout/site-header"
import { SkipLink } from "@/components/layout/skip-link"
import { ThemeSync } from "@/components/layout/theme-sync"
import { routing } from "@/i18n/routing"
import { heroPreloadScript, themeInitScript } from "@/lib/theme-init"

import "../globals.css"

const font = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
})

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale, namespace: "meta" })

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ),
    title: t("title"),
    description: t("description"),
    alternates: { languages: { vi: "/vi", en: "/en" } },
  }
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`antialiased ${font.variable}`}
      {...heroPreloadData()}
    >
      <head>
        {/* Before the blocking script below, which waits for the CSS. */}
        <InlineScript html={heroPreloadScript} asyncModule />
        {/* Sets the theme before the first paint; needs no JS bundle. */}
        <InlineScript html={themeInitScript} />
      </head>
      <body>
        <NextIntlClientProvider>
          <SkipLink />
          <ThemeSync />
          <SiteHeader />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

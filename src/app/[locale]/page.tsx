import { use } from "react"
import { setRequestLocale } from "next-intl/server"

import { CompanySection } from "@/components/sections/company-section"
import { ContactSection } from "@/components/sections/contact-section"
import { ForewordSection } from "@/components/sections/foreword-section"
import { HeroSection } from "@/components/sections/hero-section"
import { JourneySection } from "@/components/sections/journey-section"
import { SiteFooter } from "@/components/sections/site-footer"
import { companies } from "@/content/companies"

export default function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  setRequestLocale(locale)

  return (
    <>
      <main
        id="main"
        className="mx-auto flex w-full max-w-content flex-col gap-24 px-6 pt-sea-top"
      >
        <HeroSection />
        <JourneySection />
        {companies.map((company) => (
          <CompanySection key={company.id} company={company} />
        ))}
        <ForewordSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}

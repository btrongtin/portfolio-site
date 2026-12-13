import { use } from "react"
import { useTranslations } from "next-intl"
import { setRequestLocale } from "next-intl/server"

import { HeroArt } from "@/components/island/hero-art"
import { HomeHouse } from "@/components/island/home-house"
import { Island } from "@/components/island/island"
import { IslandCard } from "@/components/island/island-card"
import { Zone } from "@/components/island/zone"
import { CompanySection } from "@/components/sections/company-section"
import { ContactSection } from "@/components/sections/contact-section"
import { ForewordSection } from "@/components/sections/foreword-section"
import { HeroSection } from "@/components/sections/hero-section"
import { JourneySection } from "@/components/sections/journey-section"
import { SiteFooter } from "@/components/sections/site-footer"
import { companies } from "@/content/companies"
import type { CompanyId } from "@/content/types"
import type { Side, ZoneName } from "@/lib/route/types"

const COMPANY_PLACES: Record<
  CompanyId,
  { zone: Extract<ZoneName, "market" | "fun" | "city">; side: Side }
> = {
  geocomply: { zone: "market", side: "right" },
  "saola-labs": { zone: "fun", side: "left" },
  "vietnam-silicon": { zone: "city", side: "right" },
}

function IslandContent() {
  const zones = useTranslations("zones")

  return (
    <Island>
      <Zone name="beach">
        <HeroArt />
        <div className="island-column hero-column">
          <div data-route="hero-text" className="hero-text">
            <HeroSection />
          </div>
        </div>
      </Zone>
      <Zone name="park">
        <div className="island-column">
          <IslandCard side="left" label={zones("park")}>
            <JourneySection />
          </IslandCard>
        </div>
      </Zone>
      {companies.map((company) => {
        const { zone, side } = COMPANY_PLACES[company.id]
        return (
          <Zone key={company.id} name={zone}>
            <div className="island-column">
              <IslandCard side={side} label={zones(zone)}>
                <CompanySection company={company} />
              </IslandCard>
            </div>
          </Zone>
        )
      })}
      <Zone name="build">
        <div className="island-column">
          <IslandCard side="left" label={zones("build")}>
            <ForewordSection />
          </IslandCard>
        </div>
      </Zone>
      <Zone name="home">
        <div className="island-column home-row">
          <IslandCard side="right" label={zones("home")}>
            <ContactSection />
          </IslandCard>
          <HomeHouse />
        </div>
      </Zone>
    </Island>
  )
}

export default function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  setRequestLocale(locale)

  return (
    <>
      <IslandContent />
      <SiteFooter />
    </>
  )
}

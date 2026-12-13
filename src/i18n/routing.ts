import { defineRouting } from "next-intl/routing"

import { locales } from "@/content/types"

export const routing = defineRouting({
  locales,
  defaultLocale: "vi",
  localePrefix: "always",
})

import { useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"

export default function NotFound() {
  const t = useTranslations("notFound")

  return (
    <main id="main" className="flex min-h-svh flex-col items-start gap-4 p-6">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <Link href="/" className="underline underline-offset-4">
        {t("back")}
      </Link>
    </main>
  )
}

import Image from "next/image"
import { useTranslations } from "next-intl"

import type { ProjectView } from "@/lib/project-view"

/** A project's 4:3 concept picture, or a placeholder until the art exists. */
export function ProjectPicture({
  illustration,
  sizes,
  labelId,
}: {
  illustration: ProjectView["illustration"]
  sizes: string
  labelId?: string
}) {
  const t = useTranslations("project")

  return (
    <span className="relative block">
      {illustration ? (
        <Image
          src={illustration}
          alt=""
          sizes={sizes}
          className="aspect-4/3 w-full object-cover"
        />
      ) : (
        <span
          data-illustration-placeholder=""
          className="illustration-placeholder block aspect-4/3"
        />
      )}
      <span
        id={labelId}
        className="absolute bottom-1 left-1 rounded-sm bg-paper px-1.5 text-xs text-paper-foreground"
      >
        {t("illustration")}
      </span>
    </span>
  )
}

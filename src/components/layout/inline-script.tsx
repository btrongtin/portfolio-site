"use client"

/**
 * A script that runs from the server HTML only. When the layout re-renders on
 * the client, `text/plain` keeps React from warning about an inert <script>
 * (pattern from the Next.js "preventing flash before hydration" guide).
 */
export function InlineScript({
  html,
  asyncModule,
}: {
  html: string
  /** Runs without waiting for stylesheets that are still loading. */
  asyncModule?: boolean
}) {
  const type = asyncModule ? "module" : "text/javascript"
  return (
    <script
      type={typeof window === "undefined" ? type : "text/plain"}
      async={asyncModule}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

"use client"

/**
 * A script that runs from the server HTML only. When the layout re-renders on
 * the client, `text/plain` keeps React from warning about an inert <script>
 * (pattern from the Next.js "preventing flash before hydration" guide).
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/*
 * Checked against the Next.js 16 and next-intl 4 docs (Context7, 2026-12-13):
 * - The file is `proxy.ts` (formerly `middleware.ts`), next to `app/` in `src/`.
 *   It exports one function, either as default or named `proxy`; next-intl's
 *   setup uses `export default createMiddleware(routing)`.
 * - next-intl's recommended matcher: every path except /api, /trpc, /_next,
 *   /_vercel and paths containing a dot.
 */
import createMiddleware from "next-intl/middleware"

import { routing } from "./i18n/routing"

export default createMiddleware(routing)

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
}

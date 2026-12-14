import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin()

const nextConfig: NextConfig = {
  // AVIF first: the painted Hero is over its byte budget as WebP on phones.
  images: { formats: ["image/avif", "image/webp"] },
}

export default withNextIntl(nextConfig)

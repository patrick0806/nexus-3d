import type { NextConfig } from "next"
import { withSentryConfig } from "@sentry/nextjs/config"

const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL environment variable is not defined")
    }

    return [
      {
        source: "/api/v1/:path*",
        destination: `${API_URL}/v1/:path*`,
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nexus-3d.s3.us-east-1.amazonaws.com",
        port: "",
        pathname: "/PROD/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
}

export default withSentryConfig(nextConfig, {
  org: "cosmo-fd",
  project: "geeknizado-frontend",
  silent: true,
})

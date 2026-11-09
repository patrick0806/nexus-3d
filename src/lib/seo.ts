const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()

if (!configuredSiteUrl && process.env.NODE_ENV === "production") {
    throw new Error(
        "NEXT_PUBLIC_SITE_URL must be defined in production for canonical URLs and SEO metadata."
    )
}

export const siteUrl = new URL(configuredSiteUrl ?? "http://localhost:3000")

export function absoluteUrl(path: string) {
    return new URL(path, siteUrl).toString()
}

export function cleanDescription(
    value: string | null | undefined,
    fallback: string
) {
    const text = (value ?? fallback)
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim()
    return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text
}

export function jsonLd(value: Record<string, unknown>) {
    return { __html: JSON.stringify(value).replace(/</g, "\\u003c") }
}

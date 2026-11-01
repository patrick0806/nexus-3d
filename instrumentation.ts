import * as Sentry from "@sentry/nextjs"

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config")
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config")
  }
}

// The Next 16.3 dev server already registers several `close` listeners for
// external rewrites. Sentry adds two more per response, which crosses Node's
// default listener limit during local development. Keep request instrumentation
// enabled in production, where it is needed, but avoid the dev-only warning.
export const onRequestError =
  process.env.NODE_ENV === "production" ? Sentry.captureRequestError : undefined

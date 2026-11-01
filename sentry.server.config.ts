import * as Sentry from "@sentry/nextjs"

Sentry.init({
  enabled: process.env.NODE_ENV === "production",
  dsn:
    process.env.BETTER_STACK_DSN ??
    process.env.SENTRY_DSN ??
    process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment:
    process.env.BETTER_STACK_ENVIRONMENT ??
    process.env.SENTRY_ENVIRONMENT ??
    process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
})

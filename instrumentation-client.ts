import * as Sentry from "@sentry/nextjs"

Sentry.init({
  enabled: process.env.NODE_ENV === "production",
  dsn:
    process.env.NEXT_PUBLIC_BETTER_STACK_DSN ??
    process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment:
    process.env.NEXT_PUBLIC_BETTER_STACK_ENVIRONMENT ??
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ??
    process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
})

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart

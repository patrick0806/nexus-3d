export type UsageEvent =
  | "page_viewed"
  | "cart_item_added"
  | "checkout_completed"
  | "api_request_failed"
  | "frontend_error"

type UsageProperties = Record<string, string | number | boolean | null>

export function trackUsageEvent(
  event: UsageEvent,
  properties: UsageProperties = {}
) {
  if (typeof window === "undefined") return

  const body = JSON.stringify({ event, properties })
  const blob = new Blob([body], { type: "application/json" })

  if (navigator.sendBeacon?.("/api/telemetry", blob)) return

  void fetch("/api/telemetry", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/json" },
    keepalive: true,
  }).catch(() => undefined)
}

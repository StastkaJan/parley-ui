const ALLOWED = new Set(["http:", "https:", "mailto:"])

/** Returns the URL when its protocol is http, https or mailto (or it is relative); otherwise undefined. */
export function safeUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined
  try {
    const { protocol } = new URL(url, "https://relative.invalid")
    return ALLOWED.has(protocol) ? url : undefined
  } catch {
    return undefined
  }
}

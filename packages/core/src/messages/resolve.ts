import { en, type Messages } from "./en"

export type PartialMessages = { [K in keyof Messages]?: Partial<Messages[K]> }

export function mergeMessages(...layers: Array<PartialMessages | undefined>): PartialMessages {
  const out: Record<string, object> = {}
  for (const layer of layers) {
    if (!layer) continue
    for (const [key, slice] of Object.entries(layer)) {
      out[key] = { ...out[key], ...slice }
    }
  }
  return out as PartialMessages
}

export function resolveMessages<K extends keyof Messages>(
  component: K,
  ...overrides: Array<Partial<Messages[K]> | undefined>
): Messages[K] {
  return Object.assign({}, en[component], ...overrides.filter(Boolean))
}

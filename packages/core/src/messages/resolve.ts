import { en, type Messages } from "./en"

/** Some keys of one component's messages; a key left `undefined` falls back to the next layer. */
export type MessageOverrides<K extends keyof Messages> = {
  [P in keyof Messages[K]]?: Messages[K][P] | undefined
}

/** Some keys of some components' messages, e.g. for `ParleyProvider`. */
export type PartialMessages = { [K in keyof Messages]?: MessageOverrides<K> | undefined }

function defined<T extends object>(slice: T | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(slice ?? {}).filter(([, text]) => text !== undefined),
  ) as Partial<T>
}

export function mergeMessages(...layers: Array<PartialMessages | undefined>): PartialMessages {
  const out: Record<string, object> = {}
  for (const layer of layers) {
    if (!layer) continue
    for (const [key, slice] of Object.entries(layer)) {
      out[key] = { ...out[key], ...defined(slice) }
    }
  }
  return out as PartialMessages
}

export function resolveMessages<K extends keyof Messages>(
  component: K,
  ...overrides: Array<MessageOverrides<K> | undefined>
): Messages[K] {
  return Object.assign({}, en[component], ...overrides.map(defined))
}

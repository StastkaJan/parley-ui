import { createContext, use, useMemo, type ReactNode } from "react"
import { mergeMessages, resolveMessages, type Messages, type PartialMessages } from "@parley-ui/core/messages"

interface ParleyContextValue {
  messages: PartialMessages
  locale: string
  dir: "ltr" | "rtl" | undefined
}

const ParleyContext = createContext<ParleyContextValue>({ messages: {}, locale: "en", dir: undefined })

export interface ParleyProviderProps {
  /** Translations merged over the English defaults (and over any outer provider). */
  messages?: PartialMessages | undefined
  /** BCP 47 locale for `Intl` formatting, e.g. `cs-CZ`. Inherits from an outer provider, default `en`. */
  locale?: string | undefined
  /** Text direction for arrow keys and placement. Inherits from an outer provider. Machines do not read the page's `dir` attribute, so set this for right-to-left pages. */
  dir?: "ltr" | "rtl" | undefined
  /** Sets `data-parley-theme` on a `display: contents` wrapper, so a CSS theme applies only inside. */
  theme?: string | undefined
  children?: ReactNode | undefined
}

/** Optional. Supplies translations, locale, direction and a theme scope to every parley component inside. */
export function ParleyProvider({ messages, locale, dir, theme, children }: ParleyProviderProps) {
  const parent = use(ParleyContext)
  const value = useMemo<ParleyContextValue>(
    () => ({
      messages: mergeMessages(parent.messages, messages),
      locale: locale ?? parent.locale,
      dir: dir ?? parent.dir,
    }),
    [parent, messages, locale, dir],
  )
  const content = <ParleyContext value={value}>{children}</ParleyContext>
  if (theme === undefined && dir === undefined) return content
  return (
    <div data-parley-theme={theme} dir={dir} style={{ display: "contents" }}>
      {content}
    </div>
  )
}

/** The component's messages: the `messages` prop wins over the provider, the provider over English. */
export function useMessages<K extends keyof Messages>(
  component: K,
  override?: Partial<Messages[K]>,
): Messages[K] {
  const { messages } = use(ParleyContext)
  return resolveMessages(component, messages[component] as Partial<Messages[K]> | undefined, override)
}

/** The provider's locale and direction. */
export function useLocale(): { locale: string; dir: "ltr" | "rtl" | undefined } {
  const { locale, dir } = use(ParleyContext)
  return { locale, dir }
}

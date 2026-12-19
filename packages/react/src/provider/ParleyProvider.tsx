import { createContext, use, useMemo, type ReactNode } from "react"
import {
  mergeMessages,
  resolveMessages,
  type MessageOverrides,
  type Messages,
  type PartialMessages,
} from "@parley-ui/core/messages"

interface ParleyContextValue {
  messages: PartialMessages
  locale: string
  dir: "ltr" | "rtl" | undefined
  theme: string | undefined
}

const ParleyContext = createContext<ParleyContextValue>({
  messages: {},
  locale: "en",
  dir: undefined,
  theme: undefined,
})

export interface ParleyProviderProps {
  /** Translations merged over the English defaults (and over any outer provider). */
  messages?: PartialMessages | undefined
  /** BCP 47 locale for `Intl` formatting, e.g. `cs-CZ`. Inherits from an outer provider, default `en`. */
  locale?: string | undefined
  /** Text direction for arrow keys and placement. Inherits from an outer provider. Machines do not read the page's `dir` attribute, so set this for right-to-left pages. */
  dir?: "ltr" | "rtl" | undefined
  /** Sets `data-parley-theme` on the provider's `display: contents` wrapper and on the portaled overlays inside, so a CSS theme applies only inside. Inherits from an outer provider. Overlays render in the innermost theme only: put shared tokens on `:root` or repeat them in the inner theme. */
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
      theme: theme ?? parent.theme,
    }),
    [parent, messages, locale, dir, theme],
  )
  return (
    <div data-parley-theme={theme} dir={dir} style={{ display: "contents" }}>
      <ParleyContext value={value}>{children}</ParleyContext>
    </div>
  )
}

/** The component's messages: the `messages` prop wins over the provider, the provider over English. */
export function useMessages<K extends keyof Messages>(
  component: K,
  override?: MessageOverrides<K> | undefined,
): Messages[K] {
  const { messages } = use(ParleyContext)
  return resolveMessages(component, messages[component] as MessageOverrides<K> | undefined, override)
}

/** The provider's locale and direction. */
export function useLocale(): { locale: string; dir: "ltr" | "rtl" | undefined } {
  const { locale, dir } = use(ParleyContext)
  return { locale, dir }
}

/** The provider's theme name, for `data-parley-theme` on content portaled out of the provider's wrapper. */
export function useTheme(): string | undefined {
  return use(ParleyContext).theme
}

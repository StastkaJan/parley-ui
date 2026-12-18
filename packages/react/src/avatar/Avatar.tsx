import { cx } from "@parley-ui/core/utils"
import * as avatar from "@zag-js/avatar"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { createContext, use, useId, type ComponentProps } from "react"

type AvatarApi = ReturnType<typeof avatar.connect>
const AvatarContext = createContext<AvatarApi | null>(null)

function useAvatarContext(part: string): AvatarApi {
  const ctx = use(AvatarContext)
  if (!ctx) throw new Error(`Avatar.${part} must be used inside Avatar.Root`)
  return ctx
}

export interface AvatarRootProps extends ComponentProps<"span"> {
  /** Diameter, from `--parley-size-control-*`. */
  size?: "sm" | "md" | "lg" | undefined
  /** Shape. */
  shape?: "circle" | "square" | undefined
  /** Called when the image starts loading, loads or fails. */
  onStatusChange?: ((status: "loading" | "loaded" | "error") => void) | undefined
}

/** A user image with a fallback shown while it loads or when it fails. */
function Root({ size = "md", shape = "circle", onStatusChange, className, ...rest }: AvatarRootProps) {
  const service = useMachine(avatar.machine, {
    id: useId(),
    onStatusChange: onStatusChange ? (details) => onStatusChange(details.status) : undefined,
  })
  const api = avatar.connect(service, normalizeProps)
  return (
    <AvatarContext value={api}>
      <span
        data-size={size}
        data-shape={shape}
        {...mergeProps(api.getRootProps(), { className: cx("parley-avatar", className) }, rest)}
      />
    </AvatarContext>
  )
}

export interface AvatarImageProps extends ComponentProps<"img"> {
  /** Image URL. */
  src: string
  /** Text alternative, usually the person's name. Use `""` when the name is shown next to the avatar. */
  alt: string
}

/** The image. Hidden until it has loaded. */
function Image({ className, alt, ...rest }: AvatarImageProps) {
  const api = useAvatarContext("Image")
  return <img alt={alt} {...mergeProps(api.getImageProps(), { className }, rest)} />
}

/** Shown while the image loads or after it fails: initials or an icon. Give icon-only fallbacks an `aria-label`. */
function Fallback({ className, ...rest }: ComponentProps<"span">) {
  const api = useAvatarContext("Fallback")
  return <span {...mergeProps(api.getFallbackProps(), { className }, rest)} />
}

/** A user image with a fallback: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`. */
export const Avatar = { Root, Image, Fallback }

import { cx } from "@parley-ui/core/utils"
import * as avatar from "@zag-js/avatar"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type RefObject,
} from "react"
import { Styles } from "../provider"
import avatarCss from "../styles/generated/avatar"

interface AvatarContextValue {
  api: ReturnType<typeof avatar.connect>
  imageIdRef: RefObject<string | undefined>
}
const AvatarContext = createContext<AvatarContextValue | null>(null)

function useAvatarContext(part: string): AvatarContextValue {
  const ctx = use(AvatarContext)
  if (!ctx) throw new Error(`Avatar.${part} must be used inside Avatar.Root`)
  return ctx
}

export interface AvatarRootProps extends ComponentProps<"span"> {
  /** Diameter, from `--parley-size-control-*`. */
  size?: "sm" | "md" | "lg" | undefined
  /** Shape. */
  shape?: "circle" | "square" | undefined
  /** Called when the image loads or fails. */
  onStatusChange?: ((status: "loaded" | "error") => void) | undefined
}

/** A user image with a fallback shown while it loads or when it fails. */
function Root({ size = "md", shape = "circle", onStatusChange, className, ...rest }: AvatarRootProps) {
  const imageIdRef = useRef<string | undefined>(undefined)
  const service = useMachine(avatar.machine, {
    id: useId(),
    ids: {
      root: rest.id,
      get image() {
        return imageIdRef.current
      },
    },
    onStatusChange: onStatusChange ? (details) => onStatusChange(details.status) : undefined,
  })
  const api = avatar.connect(service, normalizeProps)
  return (
    <>
      <Styles name="avatar" css={avatarCss} />
      <AvatarContext value={{ api, imageIdRef }}>
        <span
          data-size={size}
          data-shape={shape}
          {...mergeProps(api.getRootProps(), { className: cx("parley-avatar", className) }, rest)}
        />
      </AvatarContext>
    </>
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
  const { api, imageIdRef } = useAvatarContext("Image")
  const { id } = rest
  useLayoutEffect(() => {
    imageIdRef.current = id
    return () => {
      imageIdRef.current = undefined
    }
  }, [imageIdRef, id])
  return <img alt={alt} {...mergeProps(api.getImageProps(), { className }, rest)} />
}

/** Shown while the image loads or after it fails: initials or an icon. Give icon-only fallbacks an `aria-label`. */
function Fallback({ className, ...rest }: ComponentProps<"span">) {
  const { api } = useAvatarContext("Fallback")
  return <span {...mergeProps(api.getFallbackProps(), { className }, rest)} />
}

/** A user image with a fallback: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`. */
export const Avatar = { Root, Image, Fallback }

/** Colour roles shared by every component with a `tone`. Each component accepts a subset (docs/conventions.md §3). */
export type Tone = "neutral" | "primary" | "info" | "success" | "warning" | "danger"

/** A component's subset of `Tone`; a name outside the shared list is a type error. */
export type ToneOf<T extends Tone> = T

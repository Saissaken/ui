import { hoverCard } from "@ui-sdk/core/hover-card"
import { createParts } from "./create-parts"

/**
 * A preview of what a link points to, shown when the pointer rests on the link or keyboard focus stays on it.
 * Its `view` gets the parts: `trigger`, `content` and `arrow`.
 * @stable
 */
const HoverCard = createParts(hoverCard, {
  trigger: "button",
  content: "div",
  arrow: "div",
})

export { createHoverCardController } from "@ui-sdk/core/hover-card"
export type {
  HoverCardApi,
  HoverCardArrowState,
  HoverCardContentProps,
  HoverCardContentState,
  HoverCardController,
  HoverCardOpenChangeReason,
  HoverCardOptions,
  HoverCardPayloadChangeReason,
  HoverCardPrimitive,
  HoverCardTriggerProps,
  HoverCardTriggerState,
} from "@ui-sdk/core/hover-card"

export { HoverCard }

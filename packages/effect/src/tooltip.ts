import { tooltip } from "@ui-sdk/core/tooltip"
import { createParts } from "./create-parts"

/**
 * A short label or hint that appears when the pointer rests on its trigger or keyboard focus reaches it.
 * Its `view` gets the parts: `trigger`, `content`, `arrow` and `shortcut`.
 * @stable
 */
const Tooltip = createParts(tooltip, {
  trigger: "button",
  content: "div",
  arrow: "div",
  shortcut: "kbd",
})

export { createTooltipController } from "@ui-sdk/core/tooltip"
export type {
  TooltipApi,
  TooltipArrowState,
  TooltipContentProps,
  TooltipContentState,
  TooltipController,
  TooltipOpenChangeReason,
  TooltipOptions,
  TooltipPayloadChangeReason,
  TooltipPrimitive,
  TooltipShortcutProps,
  TooltipShortcutState,
  TooltipTriggerProps,
  TooltipTriggerState,
} from "@ui-sdk/core/tooltip"

export { Tooltip }

import { popover } from "@ui-sdk/core/popover"
import { createParts } from "./create-parts"

/**
 * Rich content in a floating panel, opened from a button. Its `view` gets the
 * parts: `trigger`, `content`, `viewport`, `title`, `description`, `close`,
 * `arrow` and `shortcut`. Render the content while `present("content")`,
 * inside the `viewport` part while `present("viewport")`, when it shows as a sheet.
 * @stable
 */
const Popover = createParts(popover, {
  trigger: "button",
  content: "div",
  viewport: "div",
  title: "h2",
  description: "p",
  close: "button",
  arrow: "div",
  shortcut: "span",
})

export { createPopoverController } from "@ui-sdk/core/popover"
export type {
  PopoverApi,
  PopoverArrowState,
  PopoverContentProps,
  PopoverContentState,
  PopoverController,
  PopoverDismissReason,
  PopoverFinalFocus,
  PopoverInitialFocus,
  PopoverOpenChangeReason,
  PopoverOptions,
  PopoverPayloadChangeReason,
  PopoverPrimitive,
  PopoverShortcutProps,
  PopoverShortcutState,
  PopoverTriggerProps,
  PopoverTriggerState,
} from "@ui-sdk/core/popover"

export { Popover }

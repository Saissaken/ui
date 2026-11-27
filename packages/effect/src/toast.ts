import { toastRegion } from "@ui-sdk/core/toast"
import { createParts } from "./create-parts"

/**
 * Shows a toaster's toasts: a landmark region with a list, and the `root`,
 * `title`, `description`, `action` and `close` parts of each toast.
 * Its `view` gets the parts: `region`, `list`, `root`, `title`, `description`, `action` and `close`.
 * @stable
 */
const ToastRegion = createParts(
  toastRegion,
  {
    region: "section",
    list: "div",
    root: "div",
    title: "h2",
    description: "p",
    action: "button",
    close: "button",
  },
  { name: "ToastRegion" }
)

export type {
  Toast,
  ToastAction,
  ToastActionDetails,
  ToastActionProps,
  ToastButtonState,
  ToastCancel,
  ToastCloseProps,
  ToastDismissDetails,
  ToastDismissReason,
  Toaster,
  ToastItem,
  ToastOptions,
  ToastPauseReason,
  ToastRegionOptions,
  ToastRegionPrimitive,
  ToastRegionState,
  ToastState,
  ToastType,
} from "@ui-sdk/core/toast"

export { ToastRegion }

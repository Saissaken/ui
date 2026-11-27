import { alertDialog } from "@ui-sdk/core/alert-dialog"
import { createParts } from "./create-parts"

/**
 * A modal dialog that interrupts the user with something important and waits for an answer.
 * It takes none of the props only Dialog has, like `modal`.
 * Its `view` gets the parts: `trigger`, `backdrop`, `content`, `title`, `description`, `close` and `shortcut`.
 * @stable
 */
const AlertDialog = createParts(alertDialog, {
  trigger: "button",
  backdrop: "div",
  content: "div",
  title: "h2",
  description: "p",
  close: "button",
  shortcut: "kbd",
})

export {
  confirm,
  createAlertDialogController,
  createConfirm,
} from "@ui-sdk/core/alert-dialog"
export type {
  AlertDialogBackdropState,
  AlertDialogCloseActionDetails,
  AlertDialogCloseProps,
  AlertDialogCloseState,
  AlertDialogContentProps,
  AlertDialogContentState,
  AlertDialogController,
  AlertDialogOpenChangeReason,
  AlertDialogOptions,
  AlertDialogPayloadChangeReason,
  AlertDialogPrimitive,
  AlertDialogShortcutProps,
  AlertDialogShortcutState,
  AlertDialogTriggerProps,
  AlertDialogTriggerState,
  ConfirmEntry,
  ConfirmOptions,
} from "@ui-sdk/core/alert-dialog"

export { AlertDialog }

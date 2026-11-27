import { fileInput } from "@ui-sdk/core/file-input"
import { createParts } from "./create-parts"

/**
 * Picks files by button, drop or paste. Its `input` part is the hidden file
 * input that opens the picker and submits the files.
 * Its `view` gets the parts: `root`, `input`, `trigger`, `dropzone`, `list`, `item` and `itemRemove`.
 * @stable
 */
const FileInput = createParts(fileInput, {
  root: "div",
  input: "input",
  trigger: "button",
  dropzone: "div",
  list: "div",
  item: "div",
  "item-remove": "button",
})

export {
  createFileInputController,
  formatFileSize,
  relativePath,
} from "@ui-sdk/core/file-input"
export type {
  FileInputApi,
  FileInputChange,
  FileInputChangeOptions,
  FileInputController,
  FileInputDropzoneProps,
  FileInputDropzoneState,
  FileInputDropzoneTarget,
  FileInputItemProps,
  FileInputItemRemoveState,
  FileInputItemState,
  FileInputOptions,
  FileInputPasteTarget,
  FileInputPrimitive,
  FileInputState,
  FileInputTriggerProps,
  FileInputValueChangeDetails,
  FileInputValueChangeReason,
  FileLike,
  FileRejection,
  FileRejectionReason,
  FileRules,
} from "@ui-sdk/core/file-input"

export { FileInput }

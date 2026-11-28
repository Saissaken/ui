import { textarea } from "@ui-sdk/core/input"
import { createParts } from "./create-parts"

/**
 * A multiline text input that can grow with its text.
 * Its `view` gets the parts: `root`.
 * @stable
 */
const Textarea = createParts(
  textarea,
  {
    root: "textarea",
  },
  // Enter submits only when the consumer handles it.
  { given: ["onSubmit"] }
)

export { createInputController } from "@ui-sdk/core/input"
export type {
  InputController,
  InputGroupOptions,
  InputGroupPrimitive,
  InputGroupState,
  InputOptions,
  InputPrimitive,
  InputProps,
  InputState,
  InputValueChangeReason,
  TextareaOptions,
  TextareaPrimitive,
  TextareaProps,
  TextareaState,
  TextareaSubmitDetails,
} from "@ui-sdk/core/input"

export { Textarea }

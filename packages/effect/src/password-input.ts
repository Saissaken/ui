import { passwordInput } from "@ui-sdk/core/password-input"
import { createParts } from "./create-parts"

/**
 * Holds the field and its toggle. Presses on its own text and icons focus the field.
 * Its `view` gets the parts: `root`, `control` and `toggle`.
 * @stable
 */
const PasswordInput = createParts(passwordInput, {
  root: "div",
  control: "input",
  toggle: "button",
})

export { createPasswordInputController } from "@ui-sdk/core/password-input"
export type {
  InputValueChangeReason,
  PasswordInputController,
  PasswordInputOptions,
  PasswordInputPrimitive,
  PasswordInputState,
  PasswordInputVisibleChangeReason,
} from "@ui-sdk/core/password-input"

export { PasswordInput }

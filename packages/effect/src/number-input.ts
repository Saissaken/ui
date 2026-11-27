import { numberInput } from "@ui-sdk/core/number-input"
import { createParts } from "./create-parts"

/**
 * A number typed or stepped with buttons, keys, wheel or scrub. Its
 * `hiddenInput` part submits the number as is.
 * Its `view` gets the parts: `root`, `group`, `control`, `increment`, `decrement`, `scrubArea`, `scrubAreaCursor` and `hiddenInput`.
 * @stable
 */
const NumberInput = createParts(numberInput, {
  root: "div",
  group: "div",
  control: "input",
  increment: "button",
  decrement: "button",
  "scrub-area": "div",
  "scrub-area-cursor": "div",
  "hidden-input": "input",
})

export { createNumberInputController } from "@ui-sdk/core/number-input"
export type {
  NumberInputApi,
  NumberInputButtonProps,
  NumberInputButtonState,
  NumberInputChangeOptions,
  NumberInputController,
  NumberInputOptions,
  NumberInputPrimitive,
  NumberInputScrubAreaProps,
  NumberInputState,
  NumberInputValueChangeReason,
} from "@ui-sdk/core/number-input"

export { NumberInput }

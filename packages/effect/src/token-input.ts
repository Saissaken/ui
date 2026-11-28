import { tokenInput } from "@ui-sdk/core/token-input"
import { createParts } from "./create-parts"

/**
 * A text field with atomic tokens. A TriggerMenu inside it suggests into it.
 * Its `view` gets the parts: `root`, `editor`, `token`, `tokenRemove` and `formInput`.
 * @stable
 */
const TokenInput = createParts(
  tokenInput,
  {
    root: "div",
    editor: "div",
    token: "span",
    "token-remove": "button",
    "form-input": "input",
  },
  // Enter submits only when the consumer handles it.
  { given: ["onSubmit"] }
)

export {
  createTokenInputController,
  defaultCodec,
  fromText,
  toLabel,
  toText,
} from "@ui-sdk/core/token-input"
export type {
  UndoStackOptions,
  TextEditorAdapter,
  TextRange,
  Token,
  TokenCodec,
  TokenDeletion,
  TokenInputApi,
  TokenInputChangeOptions,
  TokenInputController,
  TokenInputEditorProps,
  TokenInputEditorState,
  TokenInputOptions,
  TokenInputPrimitive,
  TokenInputTokenProps,
  TokenInputTokenState,
  TokenInputValue,
  TokenInputSubmitDetails,
  TokenInputValueChangeDetails,
  TokenInputValueChangeReason,
  TokenInsert,
} from "@ui-sdk/core/token-input"

export { TokenInput }

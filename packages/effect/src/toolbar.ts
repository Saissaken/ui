import { toolbar } from "@ui-sdk/core/toolbar"
import { createParts } from "./create-parts"

/**
 * A row of buttons, links and fields with one tab stop, moved through with the
 * arrow keys.
 * Its `view` gets the parts: `root`, `button`, `link`, `input`, `group` and `separator`.
 * @experimental
 */
const Toolbar = /* @__PURE__ */ createParts(toolbar, {
  root: "div",
  button: "button",
  link: "a",
  input: "input",
  group: "div",
  separator: "div",
})

export { createToolbarController } from "@ui-sdk/core/toolbar"
export type {
  ToolbarApi,
  ToolbarButtonProps,
  ToolbarButtonState,
  ToolbarController,
  ToolbarGroupProps,
  ToolbarGroupState,
  ToolbarInputProps,
  ToolbarInputState,
  ToolbarLinkState,
  ToolbarOptions,
  ToolbarOrientation,
  ToolbarPrimitive,
  ToolbarState,
  ToolbarSeparatorState,
} from "@ui-sdk/core/toolbar"

export { Toolbar }

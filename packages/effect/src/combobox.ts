import type { PrimitiveInstance } from "@ui-sdk/core"
import { combobox } from "@ui-sdk/core/combobox"
import {
  comboboxChips,
  comboboxCreate,
  comboboxItemIcons,
  comboboxSelectAll,
} from "@ui-sdk/core/renderer"
import { createParts } from "./create-parts"

// A chip's key: its value's, since a value may be an object.
const chipKey = (props: Record<string, unknown>, instance: PrimitiveInstance) =>
  (
    instance.api as { internal: { keyOf: (value: unknown) => string } }
  ).internal.keyOf(props.value)

/**
 * A text input that filters a list as you type, to select one item, or several with `multiple`.
 * Its `view` gets the parts: `root`, `label`, `input`, `trigger`, `content`, `viewport`, `header`, `list`, `item`, `itemText`, `itemIndicator`, `group`, `groupLabel`, `separator`, `empty`, `status`, `clear`, `value`, `arrow`, `formInput`, `valueInput`, `chips`, `chip`, `chipRemove`, `chipsOverflow`, `create`, `itemIcon`, `valueIcon` and `selectAll`.
 * @stable
 */
const Combobox = createParts(
  combobox,
  {
    root: "div",
    label: "label",
    input: "input",
    trigger: "button",
    content: "div",
    viewport: "div",
    header: "div",
    list: "div",
    item: "div",
    "item-text": "span",
    "item-indicator": "span",
    group: "div",
    "group-label": "div",
    separator: "div",
    empty: "div",
    status: "div",
    clear: "button",
    value: "span",
    arrow: "div",
    "form-input": "input",
    "value-input": "input",
    chips: "div",
    chip: "span",
    "chip-remove": "button",
    "chips-overflow": "span",
    create: "div",
    "item-icon": "span",
    "value-icon": "span",
    "select-all": "div",
  },
  {
    // A chip, and its remove button, keyed by its value's key, since a value
    // may be an object.
    keyBy: { chip: chipKey, "chip-remove": chipKey },
    ownKey: ["viewport"],
    features: [
      comboboxChips,
      comboboxCreate,
      comboboxItemIcons,
      comboboxSelectAll,
    ],
  }
)

export { createComboboxController } from "@ui-sdk/core/combobox"
export type {
  ComboboxApi,
  ComboboxArrowState,
  ComboboxChangeOptions,
  ComboboxChipProps,
  ComboboxChipState,
  ComboboxChipsOverflowState,
  ComboboxClearProps,
  ComboboxClearState,
  ComboboxContentProps,
  ComboboxContentState,
  ComboboxController,
  ComboboxCreateProps,
  ComboboxCreateState,
  ComboboxDismissReason,
  ComboboxEmptyState,
  ComboboxInputState,
  ComboboxItemIconProps,
  ComboboxItemIconState,
  ComboboxItemIndicatorProps,
  ComboboxItemIndicatorState,
  ComboboxItemProps,
  ComboboxItemState,
  ComboboxItemTextState,
  ComboboxOpenChangeReason,
  ComboboxOptions,
  ComboboxPrimitive,
  ComboboxQueryChangeReason,
  ComboboxSelectAllState,
  ComboboxStatusState,
  ComboboxTriggerState,
  ComboboxValue,
  ComboboxValueChangeReason,
  ComboboxValueProps,
  ComboboxValueState,
  ListAnnouncement,
  ListData,
  ListFilter,
  ListGroup,
  ListHighlightDetails,
  ListItem,
  ListSeparator,
  MatchSegment,
} from "@ui-sdk/core/combobox"

export { Combobox }
export { formInputs } from "./form-inputs"

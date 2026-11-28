import { select } from "@ui-sdk/core/select"
import { selectItemIcons, selectSelectAll } from "@ui-sdk/core/renderer"
import { createConnected, createParts } from "./create-parts"

/**
 * Picks one value, or several with `multiple`, from a list in a popup.
 * Its `view` gets the parts: `root`, `label`, `trigger`, `value`, `content`, `viewport`, `list`, `input`, `item`, `itemText`, `itemIndicator`, `group`, `groupLabel`, `separator`, `empty`, `status`, `clear`, `arrow`, `formInput`, `valueInput`, `itemIcon`, `valueIcon` and `selectAll`.
 * @stable
 */
const Select = createParts(
  select,
  {
    root: "div",
    label: "div",
    trigger: "button",
    value: "span",
    content: "div",
    viewport: "div",
    list: "div",
    input: "input",
    item: "div",
    "item-text": "span",
    "item-indicator": "span",
    group: "div",
    "group-label": "div",
    separator: "div",
    empty: "div",
    status: "div",
    clear: "button",
    arrow: "div",
    "form-input": "input",
    "value-input": "input",
    "item-icon": "span",
    "value-icon": "span",
    "select-all": "div",
  },
  {
    ownKey: ["viewport"],
    features: [selectItemIcons, selectSelectAll],
  }
)

/**
 * A trigger outside the select, and the value inside it, connected
 * through the select's `controller`. Until the select mounts, the trigger is a plain button that shows the placeholder.
 * @stable
 */
const ConnectedSelect = createConnected(select, {
  trigger: { type: "button" },
  value: {},
})

export { createSelectController } from "@ui-sdk/core/select"
export type {
  ListAnnouncement,
  ListData,
  ListFilter,
  ListGroup,
  ListHighlightDetails,
  ListItem,
  ListSeparator,
  MatchSegment,
  SelectApi,
  SelectArrowState,
  SelectChangeOptions,
  SelectClearProps,
  SelectClearState,
  SelectContentProps,
  SelectContentState,
  SelectController,
  SelectDismissReason,
  SelectEmptyState,
  SelectInputState,
  SelectItemIconProps,
  SelectItemIconState,
  SelectItemIndicatorProps,
  SelectItemIndicatorState,
  SelectItemProps,
  SelectItemState,
  SelectItemTextState,
  SelectOpenChangeReason,
  SelectOptions,
  SelectPrimitive,
  SelectQueryChangeReason,
  SelectSelectAllState,
  SelectStatusState,
  SelectTriggerProps,
  SelectTriggerState,
  SelectValue,
  SelectValueChangeReason,
  SelectValueProps,
  SelectValueState,
} from "@ui-sdk/core/select"

export { ConnectedSelect, Select }
export { formInputs } from "./form-inputs"

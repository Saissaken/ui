import { menu } from "@ui-sdk/core/menu"
import {
  menuCheckable,
  menuContextTrigger,
  menuItemIcons,
} from "@ui-sdk/core/renderer"
import { createConnected, createParts } from "./create-parts"

/**
 * A list of actions and options, opened from a button or a right-click. Its
 * `view` gets the parts: `trigger`, `contextTrigger`, `content`, `viewport`,
 * `item`, `checkboxItem`, `radioGroup`, `radioItem`, `itemIndicator`,
 * `itemIcon`, `group`, `groupLabel`, `separator` and `shortcut`. Render the
 * content while `present("content")`. A submenu is a `Menu` inside the
 * content, given the menu's `api` as its `parent`: its `trigger` is the item
 * that opens it. A group's label takes the group's `id` as its `group`, and a
 * radio item its radio group's `name`.
 * @stable
 */
const Menu = createParts(
  menu,
  {
    trigger: "button",
    "context-trigger": "div",
    content: "div",
    viewport: "div",
    item: "div",
    "checkbox-item": "div",
    "radio-group": "div",
    "radio-item": "div",
    "item-indicator": "span",
    "item-icon": "span",
    group: "div",
    "group-label": "div",
    separator: "div",
    shortcut: "span",
  },
  {
    ownKey: ["viewport"],
    features: [menuContextTrigger, menuCheckable, menuItemIcons],
  }
)

/**
 * A trigger outside the menu, connected through the menu's `controller`.
 * Until the menu mounts, the trigger is a plain button.
 * @stable
 */
const ConnectedMenu = createConnected(menu, {
  trigger: { type: "button" },
})

export { createMenuController } from "@ui-sdk/core/menu"
export type {
  MenuActionDetails,
  MenuApi,
  MenuCheckboxItemProps,
  MenuCheckboxItemState,
  MenuCheckedChangeDetails,
  MenuCheckedChangeReason,
  MenuContentProps,
  MenuContentState,
  MenuContextTriggerProps,
  MenuContextTriggerState,
  MenuController,
  MenuData,
  MenuDataItem,
  MenuDismissReason,
  MenuFinalFocus,
  MenuItemIconProps,
  MenuItemIconState,
  MenuItemIndicatorProps,
  MenuItemIndicatorState,
  MenuItemProps,
  MenuItemState,
  MenuOpenChangeReason,
  MenuOpenOptions,
  MenuOptions,
  MenuPayloadChangeReason,
  MenuPrimitive,
  MenuRadioGroupProps,
  MenuRadioGroupState,
  MenuRadioItemProps,
  MenuRadioItemState,
  MenuSubTriggerProps,
  MenuTriggerProps,
  MenuTriggerState,
  MenuValueChangeDetails,
  MenuValueChangeReason,
} from "@ui-sdk/core/menu"

export { ConnectedMenu, Menu }

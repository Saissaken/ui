import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { formatShortcut } from "@ui-sdk/core"
import type { MenuData, MenuDataItem } from "@ui-sdk/core/menu"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const MenuWithChecks = Menu.with(menuCheckable)

const VariantMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
})
type Msg = typeof VariantMessage.Type
type H = Html.H<Msg>
type Parts = Parameters<NonNullable<Parameters<typeof MenuWithChecks>[1]["view"]>>[0]

// An item's indicator, while the item is checked.
function indicator(
  h: H,
  menu: Parts,
  item: "checkbox-item" | "radio-item",
  itemKey: string,
  mark: string,
  group?: string
) {
  const props = { id: `${itemKey}-indicator`, item, itemKey, group }
  return menu.present("item-indicator", props)
    ? menu.itemIndicator(h.span, props).class(classes.indicator).children(mark)
    : null
}

// A menu's content, in its viewport when it has one.
function popup(
  h: H,
  menu: Parts,
  className: string,
  items: View.Children<Msg>,
  content: Variant["content"] = {}
) {
  const panel = menu
    .content(h.div, content)
    .class(className)
    .children(...items)
  return menu.present("content", content)
    ? menu.present("viewport")
      ? menu.viewport(h.div).children(panel)
      : panel
    : null
}

// The variant's items as parts, the same way at every level.
function entries(
  h: H,
  menu: Parts,
  items: MenuData,
  className: string
): View.Children<Msg> {
  return items.map((entry, index) => {
    const item: MenuDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry
    switch (item.type) {
      case undefined:
      case "item":
        return menu
          .item(h.div.key(item.value), {
            value: item.value,
            disabled: item.disabled,
            shortcut: item.shortcut,
            closeOnSelect: item.closeOnSelect,
            destructive: item.destructive,
          })
          .class(classes.item)
          .children(
            item.label,
            item.shortcut
              ? menu
                  .shortcut(h.span)
                  .children(formatShortcut(item.shortcut, menu.state.apple))
              : null
          )
      case "separator":
        return menu
          .separator(h.div.key(`separator-${index}`))
          .class(classes.separator)
      case "group": {
        const id = `group-${index}`
        return menu
          .group(h.div.key(id), { id })
          .children(
            item.label
              ? menu
                  .groupLabel(h.div, { id, group: id })
                  .class(classes.groupLabel)
                  .children(item.label)
              : null,
            ...entries(h, menu, item.items, className)
          )
      }
      case "checkbox":
        return menu
          .checkboxItem(h.div.key(item.value), {
            value: item.value,
            disabled: item.disabled,
            checked: item.checked,
            defaultChecked: item.defaultChecked,
            closeOnSelect: item.closeOnSelect,
          })
          .class(classes.item)
          .children(
            indicator(h, menu, "checkbox-item", item.value, "✓"),
            item.label
          )
      case "radio-group":
        return menu
          .radioGroup(h.div.key(item.name), {
            id: item.name,
            name: item.name,
            value: item.value,
            defaultValue: item.defaultValue,
          })
          .children(
            item.label
              ? menu
                  .groupLabel(h.div, { id: item.name, group: item.name })
                  .class(classes.groupLabel)
                  .children(item.label)
              : null,
            ...item.items.map((radio) =>
              menu
                .radioItem(h.div.key(radio.value), {
                  value: radio.value,
                  disabled: radio.disabled,
                  group: item.name,
                })
                .class(classes.item)
                .children(
                  indicator(h, menu, "radio-item", radio.value, "•", item.name),
                  radio.label
                )
            )
          )
      case "submenu":
        return MenuWithChecks(h, {
          key: `submenu-${index}`,
          props: { parent: menu.api },
          view: (sub) =>
            contents(h).children(
              sub
                .trigger(h.div, { disabled: item.disabled })
                .class(classes.item)
                .children(
                  item.label,
                  h.span
                    .attr("aria-hidden", "true")
                    .class(classes.chevron)
                    .children("›")
                ),
              popup(h, sub, className, entries(h, sub, item.items, className))
            ),
        })
      default:
        return null
    }
  })
}

// Each card mounts its own root, so the variant and its log are closed over.
function variantMenu(variant: Variant, env: Env) {
  const className = classes.content(variant.animation)

  return Html.component({
    name: "VariantMenu",
    model: Schema.Boolean,
    message: VariantMessage,
  }).make({
    init: () => false,
    update: (_$, message) =>
      VariantMessage.match(message, { SetOpen: ({ open }) => open }),
    view: (h, open) =>
      h.div.class("flex items-center gap-3").children(
        // A data menu also knows its items, and reports its checkbox items
        // and radio groups.
        MenuWithChecks(h, {
          props: {
            ...variant.options,
            controller: env.controller,
            container: env.container,
            ...(variant.controlled && { open }),
            onOpenChange: (next: boolean, details: { reason: string }) =>
              env.log(`openChange ${next} (${details.reason})`),
            onAction: (value: string) => env.log(`action ${value}`),
            items: variant.mode === "data" ? variant.items : undefined,
          },
          onEmit: (event) =>
            event._tag === "OpenChange" && variant.controlled
              ? VariantMessage.SetOpen({ open: event.args[0] })
              : undefined,
          view: (menu) =>
            contents(h).children(
              menu
                .trigger(h.button)
                .class(classes.trigger)
                .children(variant.trigger ?? "Open"),
              popup(
                h,
                menu,
                className,
                entries(h, menu, variant.items, className),
                variant.content
              )
            ),
        }),
        variant.controlled
          ? h.label
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .checked(open)
                  .on("change", ({ checked }) =>
                    VariantMessage.SetOpen({ open: checked })
                  ),
                "open"
              )
          : null
      ),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantMenu(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }

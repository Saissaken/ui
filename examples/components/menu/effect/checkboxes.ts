import { Html } from "@effect/ui/html"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const MenuWithChecks = Menu.with(menuCheckable)

const check = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const appearance = [
  { value: "status-bar", label: "Status bar", defaultChecked: true },
  { value: "minimap", label: "Minimap", defaultChecked: false },
]

const editor = [
  { value: "line-numbers", label: "Line numbers", defaultChecked: true },
  { value: "word-wrap", label: "Word wrap", defaultChecked: false },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    MenuWithChecks(h, {
      onEmit: (event) =>
        event._tag === "CheckedChange"
          ? log(`${event.args[1].value} ${event.args[0] ? "on" : "off"}`)
          : undefined,
      view: (menu) => {
        const checkbox = (item: (typeof appearance)[number]) => {
          const indicator = {
            id: `indicator-${item.value}`,
            item: "checkbox-item" as const,
            itemKey: item.value,
            keepMounted: true,
          }
          return menu
            .checkboxItem(h.div.key(item.value), {
              value: item.value,
              defaultChecked: item.defaultChecked,
            })
            .children(
              menu.present("item-indicator", indicator)
                ? menu.itemIndicator(h.span, indicator).children(check(h))
                : null,
              item.label
            )
        }
        return contents(h).children(
          menu.trigger(h.button).children("View"),
          menu.present("content")
            ? menu.content(h.div).children(
                menu
                  .group(h.div.key("appearance"), { id: "appearance" })
                  .children(
                    menu
                      .groupLabel(h.div, {
                        id: "appearance",
                        group: "appearance",
                      })
                      .children("Appearance"),
                    ...appearance.map(checkbox)
                  ),
                menu.separator(h.div.key("separator")),
                ...editor.map(checkbox)
              )
            : null
        )
      },
    }),
})

export { Example }

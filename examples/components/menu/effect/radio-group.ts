import { Html } from "@effect/ui/html"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const MenuWithChecks = Menu.with(menuCheckable)

const groups = [
  {
    name: "position",
    label: "Position",
    defaultValue: "bottom",
    options: ["Top", "Bottom", "Right"],
    log: (value: string) => `Panel at the ${value}`,
  },
  {
    name: "density",
    label: "Density",
    defaultValue: "comfortable",
    options: ["Compact", "Comfortable"],
    log: (value: string) => `${value} density`,
  },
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
      onEmit: (event) => {
        if (event._tag !== "ValueChange") {
          return undefined
        }
        const [value, details] = event.args
        const group = groups.find((group) => group.name === details.group)
        return group ? log(group.log(value)) : undefined
      },
      view: (menu) =>
        contents(h).children(
          menu.trigger(h.button).children("Panel"),
          menu.present("content")
            ? menu.content(h.div).children(
                ...groups.flatMap((group, index) => [
                  index > 0
                    ? menu.separator(h.div.key(`separator-${group.name}`))
                    : null,
                  menu
                    .radioGroup(h.div.key(group.name), {
                      id: group.name,
                      name: group.name,
                      defaultValue: group.defaultValue,
                    })
                    .children(
                      menu
                        .groupLabel(h.div, {
                          id: group.name,
                          group: group.name,
                        })
                        .children(group.label),
                      ...group.options.map((option) => {
                        const value = option.toLowerCase()
                        const indicator = {
                          id: `indicator-${group.name}-${value}`,
                          item: "radio-item" as const,
                          itemKey: value,
                          group: group.name,
                        }
                        return menu
                          .radioItem(h.div.key(value), {
                            value,
                            group: group.name,
                          })
                          .children(
                            menu.present("item-indicator", indicator)
                              ? menu.itemIndicator(h.span, indicator)
                              : null,
                            option
                          )
                      })
                    ),
                ])
              )
            : null
        ),
    }),
})

export { Example }
